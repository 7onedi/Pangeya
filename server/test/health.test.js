import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';

const health = async (prisma) => {
  const app = buildApp({ prisma, uploadsDir: process.cwd(), logger: false });
  const res = await app.inject({ method: 'GET', url: '/health' });
  return { code: res.statusCode, body: res.json() };
};

const db = (count) => ({ $queryRaw: async () => [{ 1: 1 }], content: { count: async () => count } });

test('/health reports how many content sections the database holds', async () => {
  assert.deepEqual(await health(db(12)), { code: 200, body: { status: 'ok', contentKeys: 12 } });
});

test('/health shows an empty database (seed not run) as contentKeys 0, still healthy', async () => {
  assert.deepEqual(await health(db(0)), { code: 200, body: { status: 'ok', contentKeys: 0 } });
});

test('/health returns 503 when the database cannot be queried', async () => {
  const broken = { $queryRaw: async () => { throw new Error('unable to open database file'); }, content: { count: async () => 0 } };
  const res = await health(broken);
  assert.equal(res.code, 503);
  assert.equal(res.body.status, 'error');
});
