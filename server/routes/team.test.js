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
const store = require('../lib/submissions');
const { isPushAddress } = require('./team');

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

const at = (p, opts = {}, password = 'correct horse battery') =>
  request(`/api/team${p}`, { ...opts, headers: { authorization: `Bearer ${encodeURIComponent(password)}` } });
const team = (p, ...rest) => at(`/requests${p}`, ...rest);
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
  let row = (await team('')).body.data.list.find((x) => x.code === code);
  assert.deepStrictEqual([row.status, row.note, row.province, row.mountain], ['checking', 'first', 'Aceh', 'Gunung Catatan']);
  await team(`/${code}`, { method: 'PATCH', body: { note: '' } });
  row = (await team('')).body.data.list.find((x) => x.code === code);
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

test('open requests come first, and the counts are the true ones', async () => {
  const old = await ask('Gunung Lama');
  const done = await ask('Gunung Selesai');
  await team(`/${done}`, { method: 'PATCH', body: { status: 'declined' } });
  const { list, counts } = (await team('')).body.data;
  assert.ok(list.findIndex((r) => r.code === old) < list.findIndex((r) => r.code === done), 'an open one is above a newer closed one');
  for (const s of ['new', 'checking', 'added', 'declined']) assert.strictEqual(counts[s] ?? 0, list.filter((r) => r.status === s).length, s);
});

// --- Volunteer sign-ups -----------------------------------------------------------------

const signUp = async (name, extra) =>
  (await request('/api/volunteers', { method: 'POST', body: { name, email: `${name.toLowerCase().replace(/ /g, '.')}@example.com`, ...extra } })).body.data.id;

test('sign-ups: the longest wait on top, and moved along', async () => {
  const [a, b, c] = [await signUp('Ana Satu', { phone: '0812-3456-789', interests: ['cleanup'] }), await signUp('Budi Dua'), await signUp('Cici Tiga')];
  let { list, total } = (await at('/volunteers')).body.data;
  assert.strictEqual(total, 3);
  assert.deepStrictEqual(list.map((v) => v.id), [a, b, c]);
  assert.deepStrictEqual([list[0].email, list[0].phone, list[0].interests], ['ana.satu@example.com', '0812-3456-789', ['cleanup']]);

  const moved = await at(`/volunteers/${a}`, { method: 'PATCH', body: { status: 'confirmed' } });
  assert.strictEqual(moved.body.data.status, 'confirmed');
  ({ list, total } = (await at('/volunteers')).body.data);
  assert.deepStrictEqual(list.map((v) => v.id), [b, c, a], 'those still waiting come first');

  for (const body of [{ status: 'gone' }, { status: 'active', email: 'x@example.com' }, {}]) {
    assert.strictEqual((await at(`/volunteers/${a}`, { method: 'PATCH', body })).status, 400, JSON.stringify(body));
  }
  assert.strictEqual((await at(`/volunteers/${c}`, { method: 'DELETE' })).status, 204);
  assert.strictEqual((await at(`/volunteers/${c}`, { method: 'DELETE' })).status, 404);
  assert.strictEqual((await at('/volunteers/vol_none', { method: 'PATCH', body: { status: 'active' } })).status, 404);
  assert.strictEqual((await at('/volunteers')).body.data.total, 2);
});

test('the public never gets the list of sign-ups', async () => {
  for (const p of ['/api/volunteers', '/api/volunteers/', '/api/team/volunteers']) {
    const res = await request(p);
    assert.ok([401, 404].includes(res.status), p);
    assert.ok(!JSON.stringify(res.body).includes('@example.com'));
  }
});

// --- Trail reports ------------------------------------------------------------------------

test('reports: unhandled first, moved along, deleted, and the contact is for the team only', async () => {
  const report = async (body) => (await request('/api/reports', { method: 'POST', body })).body.data.id;
  const a = await report({ trailSlug: 'semeru', type: 'Fire risk', severity: 'high', reporterName: 'Dewi', reporterEmail: 'dewi@example.com' });
  const b = await report({ type: 'Trail damage' });
  await at(`/reports/${b}`, { method: 'PATCH', body: { status: 'resolved' } });
  let { list, total } = (await at('/reports')).body.data;
  assert.strictEqual(total, 2);
  assert.deepStrictEqual(list.map((r) => [r.id, r.status, r.trail?.slug ?? null]), [[a, 'new', 'semeru'], [b, 'resolved', null]]);
  assert.deepStrictEqual(list[0].contact, { name: 'Dewi', email: 'dewi@example.com' });
  assert.ok(!JSON.stringify((await request('/api/reports')).body).includes('dewi@example.com'));

  assert.strictEqual((await at(`/reports/${a}`, { method: 'PATCH', body: { status: 'gone' } })).status, 400);
  assert.strictEqual((await at(`/reports/${b}`, { method: 'DELETE' })).status, 204);
  assert.strictEqual((await at(`/reports/${b}`, { method: 'DELETE' })).status, 404);
  assert.strictEqual((await request(`/api/reports/${b}`)).status, 404);
  assert.strictEqual((await at('/reports')).body.data.total, 1);
});

// --- Alerts --------------------------------------------------------------------------------

const DEVICE = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: 'BPk_-', auth: 'aa' }, lang: 'id' };

test('the key pair is made once, and only its public half leaves the server', async () => {
  const one = (await at('/alerts')).body.data;
  const two = (await at('/alerts')).body.data;
  assert.deepStrictEqual(Object.keys(one), ['publicKey', 'devices']);
  assert.strictEqual(one.devices, 0);
  assert.strictEqual(one.publicKey, two.publicKey);
  assert.strictEqual(Buffer.from(one.publicKey, 'base64url').length, 65);
  const kept = await store.getPushKeys(() => assert.fail('must not make new keys'));
  assert.strictEqual(kept.publicKey, one.publicKey);
});

test('a device is added once, updated, and removed', async () => {
  assert.deepStrictEqual((await at('/alerts', { method: 'POST', body: DEVICE })).body.data, { on: true, test: null, devices: 1 });
  await at('/alerts', { method: 'POST', body: { ...DEVICE, lang: 'en' } });
  assert.deepStrictEqual((await store.listDevices()).map((d) => [d.endpoint, d.lang]), [[DEVICE.endpoint, 'en']]);
  assert.strictEqual((await at('/alerts', { method: 'DELETE', body: { endpoint: DEVICE.endpoint } })).status, 204);
  assert.deepStrictEqual(await store.listDevices(), []);
});

test('alerts go to public web addresses only', async () => {
  for (const good of [
    'https://fcm.googleapis.com/fcm/send/x',
    'https://updates.push.services.mozilla.com/wpush/v2/x',
    'https://wns2-sg2p.notify.windows.com/w/?token=x',
    'https://web.push.apple.com/x',
    'https://push.some-other-browser.cn/x',
  ]) assert.ok(isPushAddress(good), good);
  for (const bad of [
    'http://fcm.googleapis.com/x',
    'https://localhost/x',
    'https://169.254.169.254/latest',
    'https://2130706433/x',
    'https://[::1]/x',
    'https://database/x',
    'https://metadata.google.internal/x',
    'https://fcm.googleapis.com:8443/x',
    'https://a@fcm.googleapis.com/x',
    'nonsense',
  ]) assert.ok(!isPushAddress(bad), bad);
  assert.strictEqual((await at('/alerts', { method: 'POST', body: { ...DEVICE, endpoint: 'https://localhost/x' } })).status, 400);
});

// Last: it uses up this process's guesses.
test('after ten wrong passwords even more guesses are not checked', async () => {
  const seen = [];
  for (let i = 0; i < 12; i += 1) seen.push((await team('', {}, `guess number ${i}`)).status);
  const checked = seen.filter((x) => x === 401).length;
  assert.ok(checked <= 10, `${checked} guesses were checked`);
  assert.deepStrictEqual(seen.slice(checked), Array(12 - checked).fill(429));
  assert.strictEqual((await team('')).status, 429, 'shut for the right password too, until the time is over');
});
