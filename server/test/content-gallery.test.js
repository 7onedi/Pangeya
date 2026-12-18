import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemas } from '../src/content-admin.js';

const item = (o = {}) => ({
  id: 1,
  type: 'image',
  src: '/uploads/gallery/a.webp',
  alt: { uk: 'а', en: 'a' },
  gridArea: '1 / 1 / 2 / 2',
  ...o,
});
const ok = (v) => schemas.gallery.safeParse(v).success;

test('gallery: валідні сторінки (alt як {uk,en} і старий рядок)', () => {
  assert.ok(ok([[item()]]));
  assert.ok(ok([[item({ alt: 'Concert' })]]));
  assert.ok(ok([[item({ alt: { uk: '', en: 'only en' } })]]));
});

test('gallery: alt порожній обома мовами відхиляється', () => {
  assert.ok(!ok([[item({ alt: { uk: '', en: '' } })]]));
});

test('gallery: відео вимагає embed-посилання YouTube і лише його', () => {
  const video = { type: 'video', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' };
  assert.ok(ok([[item(video)]]));
  assert.ok(!ok([[item({ type: 'video' })]]));
  assert.ok(!ok([[item({ ...video, videoUrl: 'https://evil.com/embed/dQw4w9WgXcQ' })]]));
  assert.ok(!ok([[item({ videoUrl: video.videoUrl })]])); // videoUrl у фото
});

test('gallery: gridArea, посилання і порожні сторінки', () => {
  assert.ok(!ok([[item({ gridArea: '9 / 9 / 9 / 9' })]]));
  assert.ok(!ok([[item({ src: 'javascript:alert(1)' })]]));
  assert.ok(!ok([[]]));
  assert.ok(ok([]));
});
