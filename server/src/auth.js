import bcrypt from 'bcryptjs';
import rateLimit from '@fastify/rate-limit';
import { createHash } from 'node:crypto';

const COOKIE = 'admin_session';
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PASSWORD_KEY = 'adminPasswordHash'; // Setting.key
export const MIN_PASSWORD = 12; // як у scripts/hash-password.js
export const MAX_PASSWORD_BYTES = 72; // bcrypt ігнорує все, що далі 72 байтів

const cookieOpts = () => ({
  path: '/',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  signed: true,
});

// Відбиток поточного пароля. Кладемо в cookie, щоб зміна пароля розлогінила всі інші сесії.
// Не зберігає сам хеш і не дозволяє його відновити.
const fingerprint = (hash) => createHash('sha256').update(`session:${hash}`).digest('hex').slice(0, 16);

// Відбиток чинного пароля; null, доки плагін не зареєстровано (тоді перевіряється лише строк дії)
let activeFingerprint = null;

const sessionValue = () => `${Date.now() + TTL_MS}.${activeFingerprint}`;

// preHandler для захищених маршрутів
export async function requireAdmin(req, reply) {
  const raw = req.cookies[COOKIE];
  const { valid, value } = raw ? req.unsignCookie(raw) : {};
  const [exp, fp] = valid ? String(value).split('.') : [];
  if (!valid || !(Number(exp) >= Date.now()) || (activeFingerprint !== null && fp !== activeFingerprint)) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }
}

// Передумова: app.register(import('@fastify/cookie'), { secret: process.env.COOKIE_SECRET })
// Хеш пароля: з БД (Setting), якщо пароль змінювали в адмінці, інакше ADMIN_PASSWORD_HASH з .env.
export default async function authRoutes(app, { prisma } = {}) {
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (!envHash || !process.env.COOKIE_SECRET) {
    throw new Error('ADMIN_PASSWORD_HASH and COOKIE_SECRET must be set');
  }

  const stored = prisma ? await prisma.setting.findUnique({ where: { key: PASSWORD_KEY } }) : null;
  let hash = stored?.value || envHash;
  activeFingerprint = fingerprint(hash);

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
      reply
        .setCookie(COOKIE, sessionValue(), { ...cookieOpts(), maxAge: TTL_MS / 1000 })
        .send({ ok: true });
    }
  );

  app.post('/api/admin/logout', async (req, reply) => {
    reply.clearCookie(COOKIE, cookieOpts()).send({ ok: true });
  });

  // Перевірка сесії для фронтенду: 200 якщо залогінений, інакше 401 (requireAdmin)
  app.get('/api/admin/me', { preHandler: requireAdmin }, async () => ({ ok: true }));

  // Зміна пароля: потрібен чинний пароль (вкрадена сесія сама пароль не змінить).
  // Після зміни всі інші сесії стають недійсними, поточна отримує нову cookie.
  app.post(
    '/api/admin/password',
    {
      preHandler: requireAdmin,
      config: { rateLimit: { max: 5, timeWindow: '15 minutes' } },
      schema: {
        body: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: { type: 'string', maxLength: 200 },
            newPassword: { type: 'string', maxLength: 200 },
          },
        },
      },
    },
    async (req, reply) => {
      const { currentPassword, newPassword } = req.body;
      if (!prisma) return reply.code(501).send({ error: 'not_supported' });
      if (!(await bcrypt.compare(currentPassword, hash))) {
        return reply.code(403).send({ error: 'wrong_current_password' });
      }
      if (newPassword.length < MIN_PASSWORD) {
        return reply.code(400).send({ error: 'password_too_short', min: MIN_PASSWORD });
      }
      if (Buffer.byteLength(newPassword) > MAX_PASSWORD_BYTES) {
        return reply.code(400).send({ error: 'password_too_long', maxBytes: MAX_PASSWORD_BYTES });
      }
      if (newPassword === currentPassword) {
        return reply.code(400).send({ error: 'password_unchanged' });
      }

      const next = await bcrypt.hash(newPassword, 12);
      await prisma.setting.upsert({
        where: { key: PASSWORD_KEY },
        create: { key: PASSWORD_KEY, value: next },
        update: { value: next },
      });
      hash = next;
      activeFingerprint = fingerprint(next);
      reply
        .setCookie(COOKIE, sessionValue(), { ...cookieOpts(), maxAge: TTL_MS / 1000 })
        .send({ ok: true });
    }
  );
}
