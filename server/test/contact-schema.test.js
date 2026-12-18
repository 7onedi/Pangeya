import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { schemas } from '../src/content-admin.js';

const seed = JSON.parse(readFileSync(new URL('../prisma/seed-data.json', import.meta.url), 'utf8'));

test('contact: сід містить списки і проходить схему', () => {
  assert.equal(schemas.contact.safeParse(seed.contact).success, true);
});

test('contact: списки обрізаються, порожні списки валідні', () => {
  const parsed = schemas.contact.parse({
    emails: [' a@b.org '],
    phones: [' +38 000 '],
    addresses: [{ uk: '  вул. Хрещатик, 1 ' }],
  });
  assert.deepEqual(parsed, { emails: ['a@b.org'], phones: ['+38 000'], addresses: [{ uk: 'вул. Хрещатик, 1', en: '' }] });
  assert.deepEqual(schemas.contact.parse({}), { emails: [], phones: [], addresses: [] });
});

test('contact: некоректний email, порожній телефон і порожня адреса відхиляються', () => {
  assert.equal(schemas.contact.safeParse({ emails: ['oops'] }).success, false);
  assert.equal(schemas.contact.safeParse({ phones: [' '] }).success, false);
  assert.equal(schemas.contact.safeParse({ addresses: [{ uk: '', en: '' }] }).success, false);
});

test('contact: не більше 10 елементів, адреса до 500 символів', () => {
  assert.equal(schemas.contact.safeParse({ emails: Array(11).fill('a@b.org') }).success, false);
  assert.equal(schemas.contact.safeParse({ emails: Array(10).fill('a@b.org') }).success, true);
  assert.equal(schemas.contact.safeParse({ addresses: [{ uk: 'x'.repeat(501), en: '' }] }).success, false);
  assert.equal(schemas.contact.safeParse({ addresses: [{ uk: 'x'.repeat(500), en: '' }] }).success, true);
});
