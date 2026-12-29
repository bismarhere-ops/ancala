'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-team-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_MAX = '10000';
process.env.TEAM_PASSWORD = 'correct horse battery';
delete process.env.DATABASE_URL;
delete process.env.NETLIFY_DATABASE_URL;

const request = require('./test-helper');

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

const team = (p, opts = {}, password = 'correct horse battery') =>
  request(`/api/team/requests${p}`, { ...opts, headers: { authorization: `Bearer ${password}` } });
const ask = async (mountain) => (await request('/api/requests', { method: 'POST', body: { kind: 'new', mountain } })).body.data.code;

test('a request goes from new to added, and links to its page', async () => {
  const code = await ask('Gunung Contoh');
  const first = (await request(`/api/requests/${code}`)).body.data;
  const res = await team(`/${code}`, { method: 'PATCH', body: { status: 'added', trailSlug: 'prau', note: 'Thank you!' } });
  assert.strictEqual(res.status, 200);
  const now = (await request(`/api/requests/${code}`)).body.data;
  assert.strictEqual(now.status, 'added');
  assert.deepStrictEqual(now.trail, { slug: 'prau', name: 'Prau' });
  assert.ok(now.updatedAt > first.updatedAt);
  assert.strictEqual(now.createdAt, first.createdAt);
});

test('only the given fields change; an empty note clears it', async () => {
  const code = await ask('Gunung Catatan');
  await team(`/${code}`, { method: 'PATCH', body: { note: 'first', province: 'Aceh' } });
  await team(`/${code}`, { method: 'PATCH', body: { status: 'checking' } });
  let row = (await team('')).body.data.find((x) => x.code === code);
  assert.deepStrictEqual([row.status, row.note, row.province, row.mountain], ['checking', 'first', 'Aceh', 'Gunung Catatan']);
  await team(`/${code}`, { method: 'PATCH', body: { note: '' } });
  row = (await team('')).body.data.find((x) => x.code === code);
  assert.deepStrictEqual([row.status, row.note], ['checking', null]);
});

test('refuses changes that make no sense', async () => {
  const code = await ask('Gunung Aneh');
  for (const body of [{ status: 'open' }, { trailSlug: 'not-here' }, { mountain: '' }, { contact_email: 'x@example.com' }, { id: 'FG-2222-2222' }]) {
    assert.strictEqual((await team(`/${code}`, { method: 'PATCH', body })).status, 400, JSON.stringify(body));
  }
  assert.strictEqual((await team('/FG-2222-2222', { method: 'PATCH', body: { status: 'added' } })).status, 404);
});

test('deletes one request and nothing else', async () => {
  const [a, b] = [await ask('Gunung Hapus'), await ask('Gunung Tetap')];
  assert.strictEqual((await team(`/${a}`, { method: 'DELETE' })).status, 204);
  assert.strictEqual((await team(`/${a}`, { method: 'DELETE' })).status, 404);
  assert.strictEqual((await request(`/api/requests/${a}`)).status, 404);
  assert.strictEqual((await request(`/api/requests/${b}`)).status, 200);
});

// Last: it uses up this process's guesses.
test('after ten wrong passwords even more guesses are not checked', async () => {
  const seen = [];
  for (let i = 0; i < 12; i += 1) seen.push((await team('', {}, `guess number ${i}`)).status);
  assert.deepStrictEqual(seen.slice(0, 10), Array(10).fill(401));
  assert.deepStrictEqual(seen.slice(10), [429, 429]);
});
