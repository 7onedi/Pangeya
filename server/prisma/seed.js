import { PrismaClient } from '@prisma/client';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sizeOf from 'image-size';

const here = dirname(fileURLToPath(import.meta.url));
const force = process.argv.includes('--force');
const IMAGES_DIR = process.env.SEED_IMAGES_DIR || '/seed-images';
const ASSETS_DIR = process.env.SEED_ASSETS_DIR || '/seed-assets'; // frontend/src/assets
const UPLOADS_DIR = process.env.UPLOADS_DIR || resolve(here, '../uploads');
const PREFIX = '/uploads/';

const prisma = new PrismaClient();
const docs = JSON.parse(readFileSync(join(here, 'seed-data.json'), 'utf8'));

// Іконки і фони пелюсток лежать у assets/icons та assets/petals/bg, решта у assets/images
const sourceFor = (rel) => {
  if (rel.startsWith('petals-icons/')) return join(ASSETS_DIR, 'icons', rel.slice('petals-icons/'.length));
  if (rel.startsWith('petals-bg/')) return join(ASSETS_DIR, 'petals/bg', rel.slice('petals-bg/'.length));
  return join(IMAGES_DIR, rel);
};

// Every "/uploads/..." string in the documents is an image to copy and register
const collect = (v, out = new Set()) => {
  if (typeof v === 'string') {
    if (v.startsWith(PREFIX)) out.add(v);
  } else if (v && typeof v === 'object') {
    Object.values(v).forEach((x) => collect(x, out));
  }
  return out;
};

const main = async () => {
  const paths = [...collect(docs)].sort();

  const missing = paths.filter((p) => !existsSync(sourceFor(p.slice(PREFIX.length))));
  if (missing.length) {
    throw new Error(`Missing seed source images:\n${missing.join('\n')}`);
  }

  for (const p of paths) {
    const rel = p.slice(PREFIX.length);
    const dest = join(UPLOADS_DIR, rel);
    if (force || !existsSync(dest)) {
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(sourceFor(rel), dest);
    }
    let w = null;
    let h = null;
    try {
      ({ width: w, height: h } = sizeOf(dest));
    } catch {
      // non-raster or unreadable: keep w/h null
    }
    const data = { w, h, size: statSync(dest).size };
    await prisma.media.upsert({ where: { path: p }, create: { path: p, ...data }, update: data });
  }
  console.log(`media: ${paths.length} files`);

  for (const [key, data] of Object.entries(docs)) {
    const exists = await prisma.content.findUnique({ where: { key } });
    if (exists && !force) {
      console.log(`content: ${key} — skipped (already exists, use --force to overwrite)`);
      continue;
    }
    await prisma.content.upsert({ where: { key }, create: { key, data }, update: { data } });
    console.log(`content: ${key} — ${exists ? 'overwritten' : 'created'}`);
  }
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
