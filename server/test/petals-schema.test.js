import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOLDERS } from '../src/media-admin.js';
import { schemas } from '../src/content-admin.js';

const petal = (patch = {}, text = {}) => ({
  id: 1,
  text: { title: 'CRAFT', description: { uk: 'Крафт', en: 'Craft' }, offset: { x: 0, y: 0 }, ...text },
  color: '#8B5328',
  icon: { path: '/uploads/petals-icons/craft-ico.svg', scale: 1.2 },
  backgroundImage: { src: '/uploads/petals-bg/craft.png', offsetX: 0, offsetY: 0 },
  route: '/craft',
  ...patch,
});
const parse = (p) => schemas.petals.safeParse([p]);

test('petals: опис може бути { uk, en } або старим рядком', () => {
  assert.ok(parse(petal()).success);
  assert.ok(parse(petal({}, { description: 'Web-store of craft' })).success);
  assert.ok(parse(petal({}, { description: { uk: 'Крафт', en: '' } })).success); // англійський переклад необов'язковий
});

test('petals: опис не довший за 120 символів у кожній мові', () => {
  assert.ok(!parse(petal({}, { description: { uk: 'я'.repeat(121), en: '' } })).success);
  assert.ok(!parse(petal({}, { description: { uk: '', en: 'x'.repeat(121) } })).success);
  assert.ok(!parse(petal({}, { description: 'x'.repeat(121) })).success);
});

test('petals: cardImage необов\'язкове, шлях лише безпечний', () => {
  assert.ok(parse(petal()).success);
  assert.ok(parse(petal({ cardImage: { src: '/uploads/petals-cards/craft.webp' } })).success);
  assert.ok(!parse(petal({ cardImage: { src: 'javascript:alert(1)' } })).success);
  assert.ok(!parse(petal({ cardImage: {} })).success);
});

test('media: можна завантажувати в petals-cards', () => {
  assert.ok(FOLDERS.includes('petals-cards'));
});

test('seed-data: опис кожної пелюстки має українську й англійську', () => {
  const docs = JSON.parse(readFileSync(new URL('../prisma/seed-data.json', import.meta.url), 'utf8'));
  for (const p of docs.petals) {
    assert.ok(p.text.description.uk && p.text.description.en, `пелюстка ${p.id}`);
    assert.ok(p.text.title.uk && p.text.title.en, `назва пелюстки ${p.id}`);
  }
  assert.ok(schemas.petals.safeParse(docs.petals).success);
});

const project = (downloadUrl) => ({ id: 1, title: { uk: 'П', en: 'P' }, image: '/uploads/pangeya/p.jpg', downloadUrl });

test('projects: посилання на презентацію як рядок або { uk, en }, порожнє дозволено', () => {
  const drive = 'https://drive.google.com/file/d/1/view';
  assert.ok(schemas.projects.safeParse([project(drive)]).success);
  assert.ok(schemas.projects.safeParse([project('')]).success);
  assert.ok(schemas.projects.safeParse([project({ uk: drive, en: '' })]).success);
  assert.ok(schemas.projects.safeParse([project({ uk: drive, en: drive })]).success);
});

test('projects: небезпечне посилання відхиляється в будь-якій мові', () => {
  assert.ok(!schemas.projects.safeParse([project({ uk: '', en: 'javascript:alert(1)' })]).success);
  assert.ok(!schemas.projects.safeParse([project({ uk: 'drive.google.com/x', en: '' })]).success);
  assert.ok(!schemas.projects.safeParse([project({ uk: '' })]).success);
});

test('petals: назва може бути рядком або { uk, en }, англійська необов\'язкова, українська обов\'язкова', () => {
  assert.ok(parse(petal({}, { title: 'CRAFT' })).success);
  assert.ok(parse(petal({}, { title: { uk: 'КРАФТ', en: 'CRAFT' } })).success);
  assert.ok(parse(petal({}, { title: { uk: 'КРАФТ', en: '' } })).success);
  assert.ok(!parse(petal({}, { title: { uk: '', en: 'CRAFT' } })).success);
  assert.ok(!parse(petal({}, { title: { uk: 'я'.repeat(61), en: '' } })).success);
  assert.ok(!parse(petal({}, { title: { uk: 'a', en: 'x'.repeat(61) } })).success);
});
