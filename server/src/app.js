import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

// trustProxy: за nginx ставимо 1 (кількість проксі), щоб req.ip був справжнім IP відвідувача, а не 127.0.0.1
export const buildApp = ({ prisma, uploadsDir, logger = true, trustProxy = false }) => {
  const app = Fastify({ logger, trustProxy });

  app.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/uploads/',
    // завантажені файли не повинні «вгадуватись» браузером як HTML/скрипти
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });

  app.get('/health', async (req, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      // contentKeys = 0 означає порожню БД (не запущено сід): сайт тоді показує вбудований контент
      const contentKeys = await prisma.content.count();
      return { status: 'ok', contentKeys };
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
