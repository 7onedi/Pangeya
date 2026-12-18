import { test } from 'node:test';
import assert from 'node:assert/strict';
import cookie from '@fastify/cookie';
import bcrypt from 'bcryptjs';
import { buildApp } from '../src/app.js';
import auth, { requireAdmin } from '../src/auth.js';

const SECRET = 'test-secret-test-secret-test-secret';
const ENV_PASSWORD = 'initial-password-1';

const makeApp = async ({ settings = new Map() } = {}) => {
  process.env.COOKIE_SECRET = SECRET;
  process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync(ENV_PASSWORD, 4);
  const prisma = {
    setting: {
      findUnique: async ({ where }) => (settings.has(where.key) ? { key: where.key, value: settings.get(where.key) } : null),
      upsert: async ({ where, create, update }) => void settings.set(where.key, (settings.has(where.key) ? update : create).value),
    },
    $queryRaw: async () => 1,
  };
  const app = buildApp({ prisma, uploadsDir: '/tmp', logger: false });
  await app.register(cookie, { secret: SECRET });
  await app.register(auth, { prisma });
  app.get('/api/admin/protected', { preHandler: requireAdmin }, async () => ({ ok: true }));
  await app.ready();
  return { app, settings };
};

const sessionOf = (res) => {
  const c = res.cookies.find((x) => x.name === 'admin_session');
  return c ? `admin_session=${encodeURIComponent(c.value)}` : null;
};
const login = async (app, password) => {
  const res = await app.inject({ method: 'POST', url: '/api/admin/login', payload: { password } });
  return { res, cookie: sessionOf(res) };
};
const change = (app, session, payload) =>
  app.inject({ method: 'POST', url: '/api/admin/password', payload, headers: session ? { cookie: session } : {} });
const protectedStatus = async (app, session) =>
  (await app.inject({ method: 'GET', url: '/api/admin/protected', headers: session ? { cookie: session } : {} })).statusCode;

test('requires a session', async () => {
  const { app } = await makeApp();
  const res = await change(app, null, { currentPassword: ENV_PASSWORD, newPassword: 'a-brand-new-password' });
  assert.equal(res.statusCode, 401);
});

test('changes the password: old one stops working, new one logs in, hash is stored', async () => {
  const { app, settings } = await makeApp();
  const { cookie: session } = await login(app, ENV_PASSWORD);
  const res = await change(app, session, { currentPassword: ENV_PASSWORD, newPassword: 'a-brand-new-password' });
  assert.equal(res.statusCode, 200);
  assert.ok(await bcrypt.compare('a-brand-new-password', settings.get('adminPasswordHash')));
  assert.notEqual(settings.get('adminPasswordHash'), 'a-brand-new-password');

  assert.equal((await login(app, ENV_PASSWORD)).res.statusCode, 401);
  assert.equal((await login(app, 'a-brand-new-password')).res.statusCode, 200);
});

test('current session stays valid (new cookie), other sessions are logged out', async () => {
  const { app } = await makeApp();
  const { cookie: mine } = await login(app, ENV_PASSWORD);
  const { cookie: other } = await login(app, ENV_PASSWORD);
  const res = await change(app, mine, { currentPassword: ENV_PASSWORD, newPassword: 'a-brand-new-password' });
  assert.equal(await protectedStatus(app, other), 401);
  assert.equal(await protectedStatus(app, mine), 401); // стара cookie теж недійсна
  assert.equal(await protectedStatus(app, sessionOf(res)), 200); // а видана у відповіді працює
});

test('the changed password survives a server restart; .env hash is ignored afterwards', async () => {
  const first = await makeApp();
  const { cookie: session } = await login(first.app, ENV_PASSWORD);
  await change(first.app, session, { currentPassword: ENV_PASSWORD, newPassword: 'a-brand-new-password' });

  const restarted = await makeApp({ settings: first.settings });
  assert.equal((await login(restarted.app, ENV_PASSWORD)).res.statusCode, 401);
  assert.equal((await login(restarted.app, 'a-brand-new-password')).res.statusCode, 200);
});

test('rejects a wrong current password without changing anything', async () => {
  const { app, settings } = await makeApp();
  const { cookie: session } = await login(app, ENV_PASSWORD);
  const res = await change(app, session, { currentPassword: 'not-the-password', newPassword: 'a-brand-new-password' });
  assert.equal(res.statusCode, 403);
  assert.equal(res.json().error, 'wrong_current_password');
  assert.equal(settings.size, 0);
  assert.equal(await protectedStatus(app, session), 200);
});

test('validates the new password: length, bcrypt 72-byte limit, must differ', async () => {
  const { app, settings } = await makeApp();
  const { cookie: session } = await login(app, ENV_PASSWORD);
  const tryPassword = async (newPassword) => (await change(app, session, { currentPassword: ENV_PASSWORD, newPassword })).json().error;
  assert.equal(await tryPassword('1234567'), 'password_too_short'); // 7 символів: мінімум 8
  assert.equal(await tryPassword('a'.repeat(73)), 'password_too_long');
  assert.equal(await tryPassword('я'.repeat(37)), 'password_too_long'); // 74 байти
  assert.equal(await tryPassword(ENV_PASSWORD), 'password_unchanged');
  assert.equal(settings.size, 0);
  const ok = await change(app, session, { currentPassword: ENV_PASSWORD, newPassword: 'я'.repeat(36) });
  assert.equal(ok.statusCode, 200);
});

test('rejects a malformed body', async () => {
  const { app } = await makeApp();
  const { cookie: session } = await login(app, ENV_PASSWORD);
  assert.equal((await change(app, session, { currentPassword: ENV_PASSWORD })).statusCode, 400);
  assert.equal((await change(app, session, { currentPassword: { a: 1 }, newPassword: { b: 2 } })).statusCode, 400);
});

test('is rate limited: 5 attempts per window', async () => {
  const { app } = await makeApp();
  const { cookie: session } = await login(app, ENV_PASSWORD);
  const codes = [];
  for (let i = 0; i < 6; i += 1) codes.push((await change(app, session, { currentPassword: 'wrong-password-x', newPassword: 'a-brand-new-password' })).statusCode);
  assert.deepEqual(codes, [403, 403, 403, 403, 403, 429]);
});
