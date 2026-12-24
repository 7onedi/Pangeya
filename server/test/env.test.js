import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { validateEnv } from '../src/env.js';

const hash = bcrypt.hashSync('correct horse', 4);
const good = {
  COOKIE_SECRET: 'x'.repeat(48),
  ADMIN_PASSWORD_HASH: hash,
  DATABASE_URL: 'file:/data/pangeya.db',
};

test('valid configuration has no errors or warnings', () => {
  assert.deepEqual(validateEnv(good), { errors: [], warnings: [] });
});

test('reports every missing required variable', () => {
  const { errors } = validateEnv({});
  assert.equal(errors.length, 3);
  assert.match(errors.join('\n'), /COOKIE_SECRET[\s\S]*ADMIN_PASSWORD_HASH[\s\S]*DATABASE_URL/);
});

test('a hash mangled by unquoted $ expansion is detected with a hint about quotes', () => {
  const mangled = hash.replace(/\$2[aby]\$\d{2}\$/, ''); // що лишається після розкриття $2b$12$ у .env
  const { errors } = validateEnv({ ...good, ADMIN_PASSWORD_HASH: mangled });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /single quotes/);
});

test('short COOKIE_SECRET: warning in development, error in production', () => {
  const short = { ...good, COOKIE_SECRET: 'short' };
  assert.equal(validateEnv(short).errors.length, 0);
  assert.equal(validateEnv(short).warnings.length, 1);
  const prod = validateEnv({ ...short, NODE_ENV: 'production', UPLOADS_DIR: '/var/www/uploads' });
  assert.equal(prod.errors.length, 1);
  assert.match(prod.errors[0], /COOKIE_SECRET/);
});

test('production requires UPLOADS_DIR so deploys do not wipe uploaded files', () => {
  const { errors } = validateEnv({ ...good, NODE_ENV: 'production' });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /UPLOADS_DIR/);
  assert.equal(validateEnv({ ...good, NODE_ENV: 'production', UPLOADS_DIR: '/var/www/uploads' }).errors.length, 0);
});

test('production without TRUST_PROXY warns that the login rate limit would be shared', () => {
  const prod = { ...good, NODE_ENV: 'production', UPLOADS_DIR: '/var/www/pangeya-data/uploads' };
  assert.match(validateEnv(prod).warnings.join('\n'), /TRUST_PROXY/);
  assert.deepEqual(validateEnv({ ...prod, TRUST_PROXY: 'loopback' }).warnings, []);
  assert.deepEqual(validateEnv({ ...prod, TRUST_PROXY: 'loopback' }).errors, []);
});

test('a numeric TRUST_PROXY is rejected because Fastify 5 would silently ignore it', () => {
  const { errors } = validateEnv({ ...good, TRUST_PROXY: '1' });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /loopback/);
});

test('production rejects a relative SQLite path (it would silently create an empty database inside the code folder)', () => {
  const prod = { ...good, NODE_ENV: 'production', UPLOADS_DIR: '/var/www/uploads', TRUST_PROXY: 'loopback' };
  assert.deepEqual(validateEnv({ ...prod, DATABASE_URL: 'file:./dev.db' }).errors.length, 1);
  assert.match(validateEnv({ ...prod, DATABASE_URL: 'file:./dev.db' }).errors[0], /absolute path/);
  assert.equal(validateEnv({ ...prod, DATABASE_URL: 'file:/var/www/pangeya-data/pangeya.db' }).errors.length, 0);
});
