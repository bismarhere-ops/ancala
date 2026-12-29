'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-req-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_MAX = '10000';
process.env.TEAM_PASSWORD = 'correct horse battery';
delete process.env.DATABASE_URL;
delete process.env.NETLIFY_DATABASE_URL;

const request = require('./test-helper');
const config = require('../config');
const { readCode, newCode } = require('./requests');

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

const plain = (p) => p.toLowerCase().trim();
const send = (body) => request('/api/requests', { method: 'POST', body });
const team = (p = '', opts = {}, password = 'correct horse battery') =>
  request(`/api/team/requests${p}`, { ...opts, headers: { authorization: `Bearer ${encodeURIComponent(password)}` } });

const SECRET = { name: 'Private Person', email: 'private@example.com', notes: 'my private words' };

test('codes: readable, unique, and forgiving when typed back', () => {
  const codes = new Set(Array.from({ length: 500 }, newCode));
  assert.strictEqual(codes.size, 500);
  for (const c of codes) assert.match(c, /^FG-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
  assert.strictEqual(readCode(' fg 7k3f9qxm '), 'FG-7K3F-9QXM');
  assert.strictEqual(readCode('7K3F-9QXM'), 'FG-7K3F-9QXM');
  for (const bad of ['', 'FG', 'FG-7K3F-9QX', 'FG-7K3F-9QXO', "' OR 1=1 --"]) assert.strictEqual(readCode(bad), null, bad);
});

test('asking for a mountain gives a code that shows the status, never the contact details', async () => {
  const res = await send({ kind: 'new', mountain: 'Gunung Raya', province: 'Lampung', sourceUrl: 'https://example.com/raya', ...SECRET });
  assert.strictEqual(res.status, 201);
  const followed = await request(`/api/requests/${res.body.data.code.toLowerCase().replace(/-/g, '')}`);
  assert.strictEqual(followed.status, 200);
  assert.strictEqual(followed.body.data.status, 'new');
  assert.strictEqual(followed.body.data.mountain, 'Gunung Raya');
  assert.strictEqual(followed.headers['cache-control'], 'no-store');
  for (const s of Object.values(SECRET)) assert.ok(!JSON.stringify(followed.body).includes(s), s);
});

test('nothing a visitor wrote is public until the team starts on it', async () => {
  const { body } = await send({ kind: 'new', mountain: 'Unchecked Words Peak', ...SECRET });
  let list = await request('/api/requests');
  assert.ok(!JSON.stringify(list.body).includes('Unchecked Words Peak'));
  assert.ok(list.body.waiting >= 1, 'only the number waiting is public');

  await team(`/${body.data.code}`, { method: 'PATCH', body: { status: 'checking', mountain: 'Tidy Name', note: 'Looking for the park rules' } });
  list = await request('/api/requests');
  const line = list.body.data.find((x) => x.mountain === 'Tidy Name');
  assert.strictEqual(line.status, 'checking');
  for (const s of [...Object.values(SECRET), body.data.code]) assert.ok(!JSON.stringify(list.body).includes(s), s);
  assert.strictEqual((await request(`/api/requests/${body.data.code}`)).body.data.note, 'Looking for the park rules');

  await team(`/${body.data.code}`, { method: 'PATCH', body: { status: 'declined' } });
  list = await request('/api/requests');
  assert.ok(!JSON.stringify(list.body).includes('Tidy Name'), 'declined is between us and the person who asked');
});

test('several people asking for one mountain make one line', async () => {
  for (const mountain of ['Gunung Seminung', 'gn. seminung', 'Mount Seminung']) {
    const { body } = await send({ kind: 'new', mountain });
    await team(`/${body.data.code}`, { method: 'PATCH', body: { status: 'checking' } });
  }
  const { body } = await request('/api/requests');
  const lines = body.data.filter((x) => /seminung/i.test(x.mountain));
  assert.strictEqual(lines.length, 1);
  assert.strictEqual(lines[0].people, 3);
});

test('two mountains of one name in two provinces stay two lines', async () => {
  const add = async (province, changes) => {
    const { body } = await send({ kind: 'new', mountain: 'Gunung Kembar', province });
    await team(`/${body.data.code}`, { method: 'PATCH', body: { status: 'checking', ...changes } });
  };
  await add('Jawa Barat', { status: 'added', trailSlug: 'prau' });
  await add('Aceh');
  await add('aceh ');
  const lines = (await request('/api/requests')).body.data.filter((x) => x.mountain === 'Gunung Kembar');
  assert.deepStrictEqual(
    lines.map((x) => [plain(x.province), x.status, x.people, x.trail?.slug ?? null]).sort(),
    [['aceh', 'checking', 2, null], ['jawa barat', 'added', 1, 'prau']]
  );
});

test('information about a mountain that is here', async () => {
  const ok = await send({ kind: 'info', trailSlug: 'semeru', notes: 'The basecamp moved' });
  assert.strictEqual(ok.status, 201);
  assert.strictEqual(ok.body.data.mountain, 'Semeru (Mahameru)');
  const { data } = (await request(`/api/requests/${ok.body.data.code}`)).body;
  assert.deepStrictEqual(data.trail, { slug: 'semeru', name: 'Semeru (Mahameru)' });
  assert.strictEqual((await send({ kind: 'info', trailSlug: 'not-here', notes: 'xx' })).status, 400);
});

test('the number waiting counts missing mountains, not corrections', async () => {
  const waiting = async () => (await request('/api/requests')).body.waiting;
  const before = await waiting();
  await send({ kind: 'info', trailSlug: 'andong', notes: 'New ticket price' });
  assert.strictEqual(await waiting(), before);
  await send({ kind: 'new', mountain: 'Gunung Dihitung' });
  assert.strictEqual(await waiting(), before + 1);
});

for (const [what, body] of [
  ['no mountain', { kind: 'new' }],
  ['a blank mountain', { kind: 'new', mountain: '   ' }],
  ['no kind', { mountain: 'Raya' }],
  ['information without words', { kind: 'info', trailSlug: 'semeru' }],
  ['information about nothing', { kind: 'info', notes: 'hello there' }],
  ['a link that runs code', { kind: 'new', mountain: 'Raya', sourceUrl: 'javascript:alert(1)' }],
  ['a bad email', { kind: 'new', mountain: 'Raya', email: 'nope' }],
  ['very long words', { kind: 'new', mountain: 'Raya', notes: 'x'.repeat(2001) }],
]) {
  test(`refuses ${what}`, async () => {
    assert.strictEqual((await send(body)).status, 400);
  });
}

test('blank optional fields are fine, as a form sends them', async () => {
  const res = await send({ kind: 'new', mountain: 'Raya', province: '', notes: '', sourceUrl: '', name: '', email: '' });
  assert.strictEqual(res.status, 201);
});

test('a program that fills in the hidden field gets a code that leads nowhere', async () => {
  const res = await send({ kind: 'new', mountain: 'Spam Peak', website: 'https://spam.example' });
  assert.strictEqual(res.status, 201);
  assert.strictEqual((await request(`/api/requests/${res.body.data.code}`)).status, 404);
});

test('an unknown or impossible code is simply not found', async () => {
  for (const c of ['FG-2222-2222', 'x', '%27%20OR%201=1']) assert.strictEqual((await request(`/api/requests/${c}`)).status, 404, c);
});

// --- Team side ---------------------------------------------------------------------

test('the team sees everything, and only the team', async () => {
  await send({ kind: 'new', mountain: 'Team Sees This', ...SECRET });
  const all = await team();
  assert.strictEqual(all.status, 200);
  assert.strictEqual(all.headers['cache-control'], 'no-store');
  const mine = all.body.data.list.find((x) => x.mountain === 'Team Sees This');
  assert.deepStrictEqual(mine.contact, { name: SECRET.name, email: SECRET.email });

  for (const [method, p, body] of [['GET', ''], ['PATCH', `/${mine.code}`, { status: 'added' }], ['DELETE', `/${mine.code}`]]) {
    for (const headers of [{}, { authorization: 'Bearer wrong password!' }, { authorization: 'correct horse battery' }]) {
      const res = await request(`/api/team/requests${p}`, { method, headers, ...(body && { body }) });
      // 429 once the guess limit is reached: shut either way.
      assert.ok([401, 429].includes(res.status), `${method} ${res.status}`);
      assert.ok(!JSON.stringify(res.body).includes(SECRET.email));
    }
  }
});

test('without a password, or with a short one, nobody gets in', async () => {
  const real = config.team.password;
  try {
    for (const weak of ['', 'short']) {
      config.team.password = weak;
      assert.ok([503, 429].includes((await team('', {}, weak || 'x')).status), `"${weak}"`);
    }
  } finally {
    config.team.password = real;
  }
});
