import { PrismaClient } from '@prisma/client';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';
import cookie from '@fastify/cookie';
import auth from './auth.js';
import contentAdmin from './content-admin.js';
import mediaAdmin from './media-admin.js';
import { validateEnv } from './env.js';

const { errors, warnings } = validateEnv();
warnings.forEach((w) => console.warn(`[config] ${w}`));
if (errors.length) {
  console.error(`Invalid configuration:\n${errors.map((e) => ` - ${e}`).join('\n')}`);
  process.exit(1);
}

// TRUST_PROXY: "false" (за замовчуванням), "true" або адреса проксі: "loopback" для nginx на тому ж VPS.
// Число (кількість проксі) Fastify 5 не підтримує, env.js відхиляє його при старті.
const parseTrustProxy = (value) => {
  if (!value || value === 'false') return false;
  if (value === 'true') return true;
  return value;
};

const here = dirname(fileURLToPath(import.meta.url));
const uploadsDir = process.env.UPLOADS_DIR || resolve(here, '../uploads');
mkdirSync(uploadsDir, { recursive: true });

const prisma = new PrismaClient();
const app = buildApp({ prisma, uploadsDir, trustProxy: parseTrustProxy(process.env.TRUST_PROXY) });
app.addHook('onClose', () => prisma.$disconnect());

await app.register(cookie, { secret: process.env.COOKIE_SECRET });
await app.register(auth, { prisma });
await app.register(contentAdmin, { prisma });
await app.register(mediaAdmin, { prisma, uploadsDir });

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => app.close().then(() => process.exit(0)));
}

try {
  // HOST: у Docker 0.0.0.0, на VPS за nginx 127.0.0.1 (порт API не має бути доступний ззовні)
  await app.listen({ host: process.env.HOST || '0.0.0.0', port: Number(process.env.PORT) || 4000 });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
