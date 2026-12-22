import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { cardStem, listCardFiles, storeCard, upgradeDescription, upgradeTitle } from '../src/petals-update.js';

const petal = (description, src = '/uploads/petals-bg/craft.png') => ({
  id: 1,
  text: { title: 'CRAFT', description, offset: { x: 0, y: 0 } },
  backgroundImage: { src },
});

test('опис-рядок стає { uk, en }, відомий переклад підставляється', () => {
  const p = petal('Travel agency');
  assert.equal(upgradeDescription(p), true);
  assert.deepEqual(p.text.description, { uk: 'Туристична агенція', en: 'Travel agency' });
});

test('невідомий опис: українська копія збігається з англійським', () => {
  const p = petal('Something new');
  upgradeDescription(p);
  assert.deepEqual(p.text.description, { uk: 'Something new', en: 'Something new' });
});

test('вже перекладений опис не змінюється (повторний запуск безпечний)', () => {
  const p = petal({ uk: 'Крафт', en: '' });
  assert.equal(upgradeDescription(p), false);
  assert.deepEqual(p.text.description, { uk: 'Крафт', en: '' });
});

test('картка шукається за назвою файлу фону, регістр і розширення не важливі', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cards-'));
  const up = mkdtempSync(join(tmpdir(), 'up-'));
  await sharp({ create: { width: 40, height: 20, channels: 3, background: '#c00' } }).jpeg().toFile(join(dir, 'Craft.JPG'));
  writeFileSync(join(dir, 'README.txt'), 'не картинка');
  const files = listCardFiles(dir);
  assert.deepEqual([...files.keys()], ['craft']);
  assert.equal(cardStem(petal('x')), 'craft');
  const stored = await storeCard(files.get('craft'), 'craft', up);
  assert.equal(stored.path, '/uploads/petals-cards/craft.webp');
  assert.equal(stored.w, 40);
  assert.ok(stored.size > 0 && existsSync(join(up, 'petals-cards/craft.webp')));
});

test('немає папки карток: порожній список', () => {
  assert.equal(listCardFiles('/no/such/dir').size, 0);
});

test('назва-рядок стає { uk, en }, відома англійська форма підставляється', () => {
  const a = petal('x');
  a.text.title = 'ЕКО-ЦЕНТР СТІНА';
  assert.equal(upgradeTitle(a), true);
  assert.deepEqual(a.text.title, { uk: 'ЕКО-ЦЕНТР СТІНА', en: 'ECO CENTER STINA' });
  const b = petal('x');
  assert.equal(upgradeTitle(b), true);
  assert.deepEqual(b.text.title, { uk: 'CRAFT', en: 'CRAFT' });
  assert.equal(upgradeTitle(b), false); // повторний запуск нічого не змінює
});
