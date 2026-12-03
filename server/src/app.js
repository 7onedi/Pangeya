import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

export const buildApp = ({ prisma, uploadsDir, logger = true }) => {
  const app = Fastify({ logger });

  app.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/uploads/',
    // завантажені файли не повинні «вгадуватись» браузером як HTML/скрипти
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });

  app.get('/health', async (req, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok' };
    } catch (err) {
      req.log.error(err);
      return reply.code(503).send({ status: 'error' });
    }
  });

  // All sections in one request: { contact: {...}, team: [...], ... }
  app.get('/api/content', async () => {
    const rows = await prisma.content.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.data]));
  });

  return app;
};
