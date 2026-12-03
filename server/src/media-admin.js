import multipart from '@fastify/multipart';
import sharp from 'sharp';
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, parse, resolve, sep } from 'node:path';
import { requireAdmin } from './auth.js';

// Куди можна завантажувати. Шлях у БД і в Content: /uploads/<folder>/<file>
export const FOLDERS = ['team', 'projects', 'partners', 'gallery'];

const PREFIX = '/uploads/';
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_IMAGE_SIDE = 1600; // довша сторона після стиснення
const MAX_INPUT_PIXELS = 40_000_000; // захист від «бомб» розпакування
const WEBP_QUALITY = 85;

// На слабкому VPS не даємо sharp забирати всі ядра і кешувати зображення в пам'яті
sharp.cache(false);
sharp.concurrency(1);

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Тип визначаємо за вмістом, а не за іменем чи Content-Type від клієнта
export const detectType = (buf) => {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image';
  if (buf.subarray(0, 8).equals(PNG_MAGIC)) return 'image';
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'image';
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  return null;
};

// Ім'я файлу від клієнта не використовуємо як шлях: лише безпечна «основа» + випадковий суфікс
export const safeStem = (filename = '') => {
  const stem = parse(String(filename).replace(/\\/g, '/').split('/').pop()).name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return stem || 'file';
};

const DELETABLE_PATH = /^\/uploads\/[a-z0-9_-]+\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * POST   /api/admin/media?folder=team   multipart, поле "file"  ->  { path, w, h, size, type }
 * DELETE /api/admin/media?path=/uploads/team/x.webp              ->  { ok: true }  (409, якщо файл використовується)
 *
 * Фото: перевірка за вмістом, автоповорот за EXIF, ресайз до 1600px, WebP, метадані (GPS тощо) прибираються.
 * PDF: перевірка сигнатури, без змін. Ліміти: фото 10 МБ, PDF 20 МБ.
 */
export default async function mediaAdmin(app, { prisma, uploadsDir }) {
  const root = resolve(uploadsDir);
  await app.register(multipart, { limits: { fileSize: MAX_PDF_BYTES, files: 1, fields: 5, parts: 6 } });

  app.post(
    '/api/admin/media',
    {
      onRequest: requireAdmin, // до розбору тіла: неавторизований запит файл не читає
      schema: {
        querystring: {
          type: 'object',
          required: ['folder'],
          properties: { folder: { type: 'string', enum: FOLDERS } },
        },
      },
    },
    async (req, reply) => {
      if (!req.isMultipart()) return reply.code(400).send({ error: 'multipart_required' });
      const part = await req.file();
      if (!part) return reply.code(400).send({ error: 'no_file' });

      let buf;
      try {
        buf = await part.toBuffer();
      } catch (err) {
        if (err.code === 'FST_REQ_FILE_TOO_LARGE') {
          return reply.code(413).send({ error: 'file_too_large', maxBytes: MAX_PDF_BYTES });
        }
        throw err;
      }

      const type = detectType(buf);
      if (!type) return reply.code(415).send({ error: 'unsupported_type', allowed: ['jpeg', 'png', 'webp', 'pdf'] });
      const limit = type === 'pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
      if (buf.length > limit) return reply.code(413).send({ error: 'file_too_large', maxBytes: limit });

      let data = buf;
      let ext = 'pdf';
      let w = null;
      let h = null;
      if (type === 'image') {
        try {
          const out = await sharp(buf, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' })
            .rotate()
            .resize({ width: MAX_IMAGE_SIDE, height: MAX_IMAGE_SIDE, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: WEBP_QUALITY })
            .toBuffer({ resolveWithObject: true });
          data = out.data;
          ext = 'webp';
          w = out.info.width;
          h = out.info.height;
        } catch (err) {
          req.log.warn({ err }, 'image processing failed');
          return reply.code(422).send({ error: 'invalid_image' });
        }
      }

      const rel = `${req.query.folder}/${safeStem(part.filename)}-${randomBytes(4).toString('hex')}.${ext}`;
      const abs = join(root, rel);
      await mkdir(dirname(abs), { recursive: true });
      await writeFile(abs, data, { flag: 'wx' });

      const path = PREFIX + rel;
      try {
        await prisma.media.upsert({
          where: { path },
          create: { path, w, h, size: data.length },
          update: { w, h, size: data.length },
        });
      } catch (err) {
        await unlink(abs).catch(() => {}); // не залишаємо файл без запису в БД
        throw err;
      }

      return reply.code(201).send({ path, w, h, size: data.length, type });
    }
  );

  app.delete('/api/admin/media', { onRequest: requireAdmin }, async (req, reply) => {
    const path = req.query?.path;
    if (typeof path !== 'string' || !DELETABLE_PATH.test(path)) {
      return reply.code(400).send({ error: 'invalid_path' });
    }
    const abs = resolve(root, path.slice(PREFIX.length));
    if (!abs.startsWith(root + sep)) return reply.code(400).send({ error: 'invalid_path' });

    if (!(await prisma.media.findUnique({ where: { path } }))) {
      return reply.code(404).send({ error: 'not_found' });
    }

    // Файл «використовується», якщо шлях зустрічається як рядок у будь-якому розділі контенту
    const rows = await prisma.content.findMany();
    const usedIn = rows.filter((r) => JSON.stringify(r.data).includes(JSON.stringify(path))).map((r) => r.key);
    if (usedIn.length) return reply.code(409).send({ error: 'in_use', keys: usedIn });

    await prisma.media.delete({ where: { path } });
    await unlink(abs).catch((err) => {
      if (err.code !== 'ENOENT') throw err;
    });
    return { ok: true };
  });
}
