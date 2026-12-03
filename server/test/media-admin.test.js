import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import cookie from '@fastify/cookie';
import sharp from 'sharp';
import { buildApp } from '../src/app.js';
import mediaAdmin, { detectType, safeStem } from '../src/media-admin.js';

const SECRET = 'test-secret-test-secret-test-secret';
const MB = 1024 * 1024;

let uploadsDir;
before(() => {
  uploadsDir = mkdtempSync(join(tmpdir(), 'pangeya-uploads-'));
});
after(() => rmSync(uploadsDir, { recursive: true, force: true }));

const makePrisma = ({ content = [], media = new Map() } = {}) => ({
  media: {
    upsert: async ({ where, create }) => (media.set(where.path, create), create),
    findUnique: async ({ where }) => media.get(where.path) ?? null,
    delete: async ({ where }) => void media.delete(where.path),
  },
  content: { findMany: async () => content },
  $queryRaw: async () => 1,
});

const makeApp = async (prismaOptions) => {
  const prisma = makePrisma(prismaOptions);
  const app = buildApp({ prisma, uploadsDir, logger: false });
  await app.register(cookie, { secret: SECRET });
  await app.register(mediaAdmin, { prisma, uploadsDir });
  await app.ready();
  return { app, prisma };
};

const adminCookie = () => `admin_session=${encodeURIComponent(cookie.sign(String(Date.now() + 60_000), SECRET))}`;

const form = (filename, content, fieldName = 'file') => {
  const boundary = '----pangeya-test';
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`
  );
  return {
    payload: Buffer.concat([head, content, Buffer.from(`\r\n--${boundary}--\r\n`)]),
    'content-type': `multipart/form-data; boundary=${boundary}`,
  };
};

const upload = (app, filename, content, { folder = 'team', authed = true, fieldName } = {}) => {
  const { payload, 'content-type': contentType } = form(filename, content, fieldName);
  return app.inject({
    method: 'POST',
    url: `/api/admin/media?folder=${folder}`,
    payload,
    headers: { 'content-type': contentType, ...(authed ? { cookie: adminCookie() } : {}) },
  });
};

const png = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: '#cc3366' } }).png().toBuffer();

const pdf = (extra = 0) => Buffer.concat([Buffer.from('%PDF-1.4\n%test\n'), Buffer.alloc(extra, 0x20)]);

test('detectType reads magic bytes, not names', () => {
  assert.equal(detectType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.equal(detectType(Buffer.from('MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00')), null);
  assert.equal(detectType(pdf()), 'pdf');
});

test('safeStem never keeps path parts or odd characters', () => {
  assert.equal(safeStem('../../etc/passwd.png'), 'passwd');
  assert.equal(safeStem('C:\\Users\\me\\Фото Команди 1.JPG'), '1');
  assert.equal(safeStem('Фото.png'), 'file');
  assert.equal(safeStem('My Photo (final).jpeg'), 'my-photo-final');
});

test('upload requires an admin session', async () => {
  const { app } = await makeApp();
  const res = await upload(app, 'a.png', await png(10, 10), { authed: false });
  assert.equal(res.statusCode, 401);
});

test('image is downscaled to 1600px, converted to webp and registered in Media', async () => {
  const { app, prisma } = await makeApp();
  const res = await upload(app, 'Team Photo.PNG', await png(2000, 1000));
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.match(body.path, /^\/uploads\/team\/team-photo-[0-9a-f]{8}\.webp$/);
  assert.deepEqual([body.w, body.h, body.type], [1600, 800, 'image']);

  const saved = join(uploadsDir, body.path.replace('/uploads/', ''));
  assert.ok(existsSync(saved));
  const meta = await sharp(saved).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['webp', 1600, 800]);
  assert.equal(body.size, readFileSync(saved).length);
  assert.deepEqual(await prisma.media.findUnique({ where: { path: body.path } }), {
    path: body.path, w: 1600, h: 800, size: body.size,
  });
});

test('small images are not enlarged', async () => {
  const { app } = await makeApp();
  const body = (await upload(app, 'logo.png', await png(300, 200), { folder: 'partners' })).json();
  assert.deepEqual([body.w, body.h], [300, 200]);
  assert.match(body.path, /^\/uploads\/partners\//);
});

test('client-supplied name cannot escape the folder', async () => {
  const { app } = await makeApp();
  const res = await upload(app, '../../etc/passwd.png', await png(20, 20));
  assert.equal(res.statusCode, 201);
  assert.match(res.json().path, /^\/uploads\/team\/passwd-[0-9a-f]{8}\.webp$/);
});

test('pdf is stored as-is', async () => {
  const { app } = await makeApp();
  const content = pdf(1000);
  const res = await upload(app, 'Presentation.pdf', content, { folder: 'projects' });
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.match(body.path, /^\/uploads\/projects\/presentation-[0-9a-f]{8}\.pdf$/);
  assert.deepEqual([body.w, body.h, body.type], [null, null, 'pdf']);
  assert.ok(readFileSync(join(uploadsDir, body.path.replace('/uploads/', ''))).equals(content));
});

test('rejects svg, executables and text even when named .png', async () => {
  const { app } = await makeApp();
  for (const content of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), Buffer.from('MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00'), Buffer.from('just some text, not an image')]) {
    assert.equal((await upload(app, 'x.png', content)).statusCode, 415);
  }
});

test('rejects a corrupt image with valid magic bytes', async () => {
  const { app } = await makeApp();
  const res = await upload(app, 'broken.png', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('garbage-garbage-garbage')]));
  assert.equal(res.statusCode, 422);
  assert.equal(res.json().error, 'invalid_image');
});

test('size limits: image over 10 MB and pdf over 20 MB -> 413', async () => {
  const { app } = await makeApp();
  const bigImage = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(11 * MB)]);
  assert.equal((await upload(app, 'big.jpg', bigImage)).statusCode, 413);
  assert.equal((await upload(app, 'big.pdf', pdf(21 * MB), { folder: 'projects' })).statusCode, 413);
});

test('unknown folder and missing file -> 400', async () => {
  const { app } = await makeApp();
  assert.equal((await upload(app, 'a.png', await png(10, 10), { folder: 'secrets' })).statusCode, 400);
  const noFile = await app.inject({
    method: 'POST',
    url: '/api/admin/media?folder=team',
    payload: '------x--\r\n',
    headers: { 'content-type': 'multipart/form-data; boundary=----x', cookie: adminCookie() },
  });
  assert.equal(noFile.statusCode, 400);
});

test('delete: refuses files used in content, removes unused ones', async () => {
  const media = new Map();
  const content = [];
  const { app } = await makeApp({ media, content });

  const used = (await upload(app, 'used.png', await png(20, 20))).json().path;
  const unused = (await upload(app, 'unused.png', await png(20, 20))).json().path;
  content.push({ key: 'team', data: [{ id: 1, photo: used }] });

  const del = (path) => app.inject({ method: 'DELETE', url: `/api/admin/media?path=${encodeURIComponent(path)}`, headers: { cookie: adminCookie() } });
  const file = (path) => join(uploadsDir, path.replace('/uploads/', ''));

  const blocked = await del(used);
  assert.equal(blocked.statusCode, 409);
  assert.deepEqual(blocked.json(), { error: 'in_use', keys: ['team'] });
  assert.ok(existsSync(file(used)) && media.has(used));

  assert.equal((await del(unused)).statusCode, 200);
  assert.ok(!existsSync(file(unused)) && !media.has(unused));
  assert.equal((await del(unused)).statusCode, 404);
});

test('delete validates the path and requires admin', async () => {
  const { app } = await makeApp();
  const del = (path, authed = true) =>
    app.inject({ method: 'DELETE', url: `/api/admin/media?path=${encodeURIComponent(path)}`, headers: authed ? { cookie: adminCookie() } : {} });
  assert.equal((await del('/uploads/team/../../etc/passwd')).statusCode, 400);
  assert.equal((await del('/etc/passwd')).statusCode, 400);
  assert.equal((await del('/uploads/team/a.webp', false)).statusCode, 401);
});

test('uploads are served with nosniff', async () => {
  const { app } = await makeApp();
  const { path } = (await upload(app, 'a.png', await png(10, 10))).json();
  const res = await app.inject({ method: 'GET', url: path });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});
