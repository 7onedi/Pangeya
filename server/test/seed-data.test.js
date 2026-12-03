import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { schemas } from '../src/content-admin.js';

const here = dirname(fileURLToPath(import.meta.url));
const docs = JSON.parse(readFileSync(join(here, '../prisma/seed-data.json'), 'utf8'));
const assets = resolve(here, '../../frontend/src/assets');

// Сід має проходити ту саму валідацію, що й збереження з адмінки
for (const [key, schema] of Object.entries(schemas)) {
  test(`seed-data: «${key}» проходить схему`, () => {
    assert.ok(key in docs, `у seed-data немає ключа ${key}`);
    const r = schema.safeParse(docs[key]);
    assert.ok(r.success, r.success ? '' : JSON.stringify(r.error.issues.slice(0, 3)));
  });
}

test('seed-data: іконки і фони пелюсток існують у frontend/src/assets', () => {
  for (const p of docs.petals) {
    const icon = join(assets, 'icons', p.icon.path.split('/').pop());
    const bg = join(assets, 'petals/bg', p.backgroundImage.src.split('/').pop());
    assert.ok(existsSync(icon), icon);
    assert.ok(existsSync(bg), bg);
  }
});
