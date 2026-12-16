import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemas } from '../src/content-admin.js';

const ok = { googlePhotosUrl: '', email: 'administrator@pangeya.org.ua', phone: '+380976402756' };
const parse = (patch) => schemas.sideLinks.safeParse({ ...ok, ...patch });

test('sideLinks: приймає значення за замовчуванням і заповнений Google Photos', () => {
  assert.ok(parse({}).success);
  assert.ok(parse({ googlePhotosUrl: 'https://photos.app.goo.gl/abc' }).success);
  assert.ok(parse({ phone: '+38 (097) 640-27-56' }).success);
});

test('sideLinks: відхиляє небезпечні й некоректні посилання', () => {
  assert.ok(!parse({ googlePhotosUrl: 'javascript:alert(1)' }).success);
  assert.ok(!parse({ googlePhotosUrl: 'photos.app/abc' }).success);
  assert.ok(!parse({ googlePhotosUrl: '/relative' }).success);
});

test('sideLinks: перевіряє пошту і телефон', () => {
  assert.ok(!parse({ email: 'not-an-email' }).success);
  assert.ok(!parse({ email: '' }).success);
  assert.ok(!parse({ phone: 'call me' }).success);
  assert.ok(!parse({ phone: '+12' }).success);
  assert.ok(!parse({ phone: '+1234567890123456' }).success); // 16 цифр
  assert.ok(!parse({ phone: '' }).success);
});

test('team: ім’я й посада двомовні, англійська необов’язкова', async () => {
  const { schemas } = await import('../src/content-admin.js');
  const member = { id: 1, photo: '/uploads/team/a.webp', socialLinks: [] };
  const ok = schemas.team.safeParse([{ ...member, name: { uk: ' Анна ' }, position: { uk: 'Координатор', en: 'Coordinator' } }]);
  assert.equal(ok.success, true);
  assert.deepEqual(ok.data[0].name, { uk: 'Анна', en: '' });
  assert.equal(schemas.team.safeParse([{ ...member, name: { uk: '' }, position: { uk: 'x' } }]).success, false);
  assert.equal(schemas.team.safeParse([{ ...member, name: 'Анна', position: 'x' }]).success, false); // рядок уже не приймається
});
