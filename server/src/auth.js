import bcrypt from 'bcryptjs';
import rateLimit from '@fastify/rate-limit';

const COOKIE = 'admin_session';
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOpts = () => ({
  path: '/',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  signed: true,
});

// preHandler для захищених маршрутів (BE-3)
export async function requireAdmin(req, reply) {
  const raw = req.cookies[COOKIE];
  const { valid, value } = raw ? req.unsignCookie(raw) : {};
  if (!valid || Number(value) < Date.now()) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }
}

// Передумова: app.register(import('@fastify/cookie'), { secret: process.env.COOKIE_SECRET })
export default async function authRoutes(app) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !process.env.COOKIE_SECRET) {
    throw new Error('ADMIN_PASSWORD_HASH and COOKIE_SECRET must be set');
  }

  await app.register(rateLimit, { global: false });

  app.post(
    '/api/admin/login',
    {
      config: { rateLimit: { max: 5, timeWindow: '15 minutes' } },
      schema: {
        body: {
          type: 'object',
          required: ['password'],
          properties: { password: { type: 'string', maxLength: 200 } },
        },
      },
    },
    async (req, reply) => {
      const ok = await bcrypt.compare(req.body.password, hash);
      if (!ok) return reply.code(401).send({ error: 'Invalid password' });
      const exp = Date.now() + TTL_MS;
      reply
        .setCookie(COOKIE, String(exp), { ...cookieOpts(), maxAge: TTL_MS / 1000 })
        .send({ ok: true });
    }
  );

  app.post('/api/admin/logout', async (req, reply) => {
    reply.clearCookie(COOKIE, cookieOpts()).send({ ok: true });
  });

  // Перевірка сесії для фронтенду: 200 якщо залогінений, інакше 401 (requireAdmin)
  app.get('/api/admin/me', { preHandler: requireAdmin }, async () => ({ ok: true }));
}
