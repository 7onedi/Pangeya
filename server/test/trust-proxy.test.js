import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';

const ipSeenBy = async (trustProxy, { headers, remoteAddress = '127.0.0.1' } = {}) => {
  const app = buildApp({ prisma: {}, uploadsDir: process.cwd(), logger: false, trustProxy });
  app.get('/ip', async (req) => req.ip);
  return (await app.inject({ method: 'GET', url: '/ip', remoteAddress, headers })).body;
};

test('by default X-Forwarded-For is ignored', async () => {
  assert.equal(await ipSeenBy(false, { headers: { 'x-forwarded-for': '203.0.113.7' } }), '127.0.0.1');
});

test('behind nginx on the same host (loopback) the visitor IP comes from X-Forwarded-For', async () => {
  assert.equal(await ipSeenBy('loopback', { headers: { 'x-forwarded-for': '203.0.113.7' } }), '203.0.113.7');
});

test('entries a visitor put into X-Forwarded-For before nginx do not win', async () => {
  assert.equal(await ipSeenBy('loopback', { headers: { 'x-forwarded-for': '198.51.100.99, 203.0.113.7' } }), '203.0.113.7');
});

test('a client connecting directly (not via loopback) cannot fake its IP', async () => {
  assert.equal(await ipSeenBy('loopback', { remoteAddress: '198.51.100.5', headers: { 'x-forwarded-for': '203.0.113.7' } }), '198.51.100.5');
});
