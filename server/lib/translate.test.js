'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-translate-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_MAX = '10000';
const request = require('../routes/test-helper');
const { localize, translate, loadDictionary, KEEP, FILE } = require('./translate');
const { rebuild } = require('../jobs/sync-volcano-advisories');

const DATA = path.join(__dirname, '..', 'data');
const advisories = JSON.parse(fs.readFileSync(path.join(DATA, 'advisories.json'), 'utf-8'));
const dictionary = JSON.parse(fs.readFileSync(FILE, 'utf-8'));

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

test('every active notice says the same in Indonesian', () => {
  const missing = advisories
    .filter((a) => (a.status || 'active') === 'active')
    .filter((a) => !a.headlineId || (a.detail && !a.detailId))
    .map((a) => a.id);
  assert.deepStrictEqual(missing, [], 'add headlineId and detailId (see ADVISORIES.md)');
});

test('numbers and dates in a notice are the same in both languages', () => {
  // 1,000 and 1.000 are the same number; so are 4:30 and 04.30.
  const numbers = (s) => (s.match(/\d+(?:[.,:]\d+)*/g) || []).map((n) => n.replace(/[.,:]/g, '').replace(/^0+(?=\d)/, '')).sort().join(' ');
  const wrong = [];
  for (const a of advisories) {
    if (a.headlineId && numbers(a.headline) !== numbers(a.headlineId)) wrong.push(`${a.id} headline`);
    if (a.detailId && numbers(a.detail) !== numbers(a.detailId)) wrong.push(`${a.id} detail`);
  }
  assert.deepStrictEqual(wrong, []);
});

test('the automatic volcano feed writes both languages', () => {
  const { next } = rebuild([], { merapi: 3, kerinci: 2, semeru: 4 }, new Set(['merapi', 'kerinci', 'semeru']));
  assert.strictEqual(next.length, 3);
  for (const a of next) assert.ok(a.headlineId && a.detailId, a.id);
});

test('a sentence whose English has changed falls back to English, never to old Indonesian', () => {
  const d = new Map([['Closed until 1 May', 'Tutup sampai 1 Mei']]);
  assert.strictEqual(translate('Closed until 1 May', d), 'Tutup sampai 1 Mei');
  assert.strictEqual(translate('Closed until 9 May', d), 'Closed until 9 May');
});

test('codes, addresses and credits are never translated', () => {
  const d = new Map([['open', 'buka'], ['Photo: A', 'Foto: A'], ['Steep', 'Terjal']]);
  const out = localize({ accessStatus: 'open', credit: 'Photo: A', hazards: ['Steep'] }, d);
  assert.deepStrictEqual(out, { accessStatus: 'open', credit: 'Photo: A', hazards: ['Terjal'] });
});

test('the API answers in Indonesian and keeps the English the season rules read', async () => {
  const get = (u) => request(u).then((r) => r.body);
  const [en, id] = await Promise.all([get('/api/trails/rinjani'), get('/api/trails/rinjani?lang=id')]);
  assert.notStrictEqual(id.data.story.tagline, en.data.story.tagline);
  assert.deepStrictEqual(id.data.en.hazards, en.data.hazards);
  assert.strictEqual(id.data.en.bestTimeMonths, en.data.bestMonths);
  assert.strictEqual(id.data.region, en.data.region, 'region is a code the site filters by');
  assert.strictEqual(id.data.plannable, en.data.plannable);
  assert.strictEqual(en.data.en, undefined);
});

test('nearly all of the mountain record has an Indonesian version', async () => {
  const list = (await request('/api/trails?limit=100')).body.data;
  const known = loadDictionary();
  const missing = new Set();
  const walk = (v) => {
    // Names and bare figures read the same in both languages; sentences do not.
    if (typeof v === 'string') { if (/[a-z]{3,}.*\s.*[a-z]{3,}/.test(v) && translate(v, known) === v && !(v in dictionary)) missing.add(v); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!KEEP.has(k)) walk(x);
  };
  for (const { slug } of list) walk((await request(`/api/trails/${slug}`)).body.data);
  assert.deepStrictEqual([...missing].slice(0, 5), [], `${missing.size} sentences have no Indonesian`);
});
