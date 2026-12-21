import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemas } from '../src/content-admin.js';
import { cleanGallery, cleanProjects } from '../src/placeholders.js';

const rick = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
const real = 'https://www.youtube.com/embed/abcdefghijk';
const item = (o) => ({ id: 1, type: 'image', src: '/uploads/gallery/a.webp', alt: 'Photo', gridArea: '1 / 1 / 2 / 2', ...o });

test('gallery: відео-заглушка стає фото в тому самому слоті, справжнє відео не чіпаємо', () => {
  const pages = [[item({ id: 1, type: 'video', videoUrl: rick, alt: 'Outdoor activity video' }), item({ id: 2, type: 'video', videoUrl: real })]];
  const { data, changed } = cleanGallery(pages);
  assert.equal(changed, 1);
  assert.deepEqual(data[0][0], item({ id: 1, alt: 'Outdoor activity' }));
  assert.equal('videoUrl' in data[0][0], false);
  assert.equal(data[0][1].type, 'video');
  assert.equal(data[0][1].videoUrl, real);
  assert.ok(schemas.gallery.safeParse(data).success);
});

test('gallery: alt-об’єкт {uk, en} лишається як є', () => {
  const alt = { uk: 'Відео', en: 'Video' };
  const { data } = cleanGallery([[item({ type: 'video', videoUrl: rick, alt })]]);
  assert.deepEqual(data[0][0].alt, alt);
});

test('projects: /downloads/ очищаються, посилання Google Drive лишаються', () => {
  const p = (id, downloadUrl) => ({ id, title: { uk: 'П', en: 'P' }, image: '/uploads/pangeya/p.jpg', downloadUrl });
  const drive = 'https://drive.google.com/file/d/1/view';
  const { data, changed } = cleanProjects([p(1, '/downloads/a.pdf'), p(2, drive), p(3, '')]);
  assert.equal(changed, 1);
  assert.deepEqual(data.map((x) => x.downloadUrl), ['', drive, '']);
  assert.ok(schemas.projects.safeParse(data).success, 'порожній downloadUrl має проходити схему');
});

test('повторне очищення нічого не змінює', () => {
  const once = cleanGallery([[item({ type: 'video', videoUrl: rick })]]);
  assert.equal(cleanGallery(once.data).changed, 0);
  const proj = cleanProjects([{ id: 1, title: { uk: 'П', en: 'P' }, image: '/uploads/a.jpg', downloadUrl: '/downloads/a.pdf' }]);
  assert.equal(cleanProjects(proj.data).changed, 0);
});

test('cleanProjects: очищає старі /downloads/ у { uk, en } по мовах і лишає робочі', () => {
  const base = { id: 1, title: { uk: 'П', en: 'P' }, image: '/uploads/a.jpg' };
  const { data, changed } = cleanProjects([
    { ...base, downloadUrl: { uk: '/downloads/a.pdf', en: 'https://drive.google.com/en' } },
    { ...base, id: 2, downloadUrl: { uk: 'https://drive.google.com/uk', en: '' } },
  ]);
  assert.equal(changed, 1);
  assert.deepEqual(data[0].downloadUrl, { uk: '', en: 'https://drive.google.com/en' });
  assert.deepEqual(data[1].downloadUrl, { uk: 'https://drive.google.com/uk', en: '' });
  assert.ok(schemas.projects.safeParse(data).success);
});
