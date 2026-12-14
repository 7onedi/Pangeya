import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { schemas } from '../src/content-admin.js';

const seed = JSON.parse(readFileSync(new URL('../prisma/seed-data.json', import.meta.url), 'utf8'));
const { address, ...legacy } = { ...seed.contact, address: undefined };

test('contact: старий запис без адреси лишається валідним, адреса стає порожньою', () => {
  const parsed = schemas.contact.parse(legacy);
  assert.deepEqual(parsed.address, { uk: '', en: '' });
});

test('contact: адреса зберігається обрізаною, окремі мови необов’язкові', () => {
  assert.deepEqual(schemas.contact.parse({ ...legacy, address: { uk: '  вул. Хрещатик, 1 ' } }).address, { uk: 'вул. Хрещатик, 1', en: '' });
});

test('contact: адреса довша за 500 символів відхиляється', () => {
  assert.equal(schemas.contact.safeParse({ ...legacy, address: { uk: 'x'.repeat(501), en: '' } }).success, false);
  assert.equal(schemas.contact.safeParse({ ...legacy, address: { uk: 'x'.repeat(500), en: '' } }).success, true);
});
