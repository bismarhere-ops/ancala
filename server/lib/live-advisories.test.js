'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-live-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_MAX = '10000';
delete process.env.DATABASE_URL;
delete process.env.NETLIFY_DATABASE_URL;

const { createUpdater, within, FRESH_MS, RETRY_MS, BUILD_MARGIN_MS } = require('./live-advisories');

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

const BUILT = Date.parse('2026-12-28T00:00:00Z');
const notice = (id, extra) => ({ id, trail: 'semeru', type: 'fire', severity: 'danger', headline: `Closed ${id}`, ...extra });
const file = (...ids) => JSON.stringify(ids.map((id) => notice(id)));

/** An updater with a fake clock, repository and database. */
function setup({ repo, saved = null, at = BUILT + BUILD_MARGIN_MS + 1000, shippedCount = 1 }) {
  const w = { at, repo, saved, showing: ['shipped'], reads: 0, saves: 0, dbReads: 0, dbDown: false, log: [] };
  w.updater = createUpdater({
    now: () => w.at,
    builtAtMs: BUILT,
    shippedCount,
    log: (m) => w.log.push(m),
    get: async () => {
      w.reads += 1;
      if (w.repo instanceof Error) throw w.repo;
      return w.repo;
    },
    store: {
      get: async () => {
        w.dbReads += 1;
        if (w.dbDown) throw new Error('database down');
        return w.saved;
      },
      save: async (copy) => {
        if (w.dbDown) throw new Error('database down');
        w.saves += 1;
        w.saved = copy;
      },
    },
    apply: (notices) => (w.showing = notices.map((n) => n.id)),
  });
  return w;
}

test('a new closure in the repository shows without a deploy, and is saved', async () => {
  const w = setup({ repo: file('a', 'b') });
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['a', 'b']);
  assert.strictEqual(w.saved.body, w.repo);
  assert.strictEqual(w.updater.state().from, 'repository');
});

test('the database is left alone while the repository gives the same file', async () => {
  const w = setup({ repo: file('a') });
  await w.updater.refresh();
  assert.strictEqual(w.saves, 1);
  for (let i = 0; i < 3; i += 1) {
    w.at += FRESH_MS + 1;
    await w.updater.refresh();
  }
  assert.strictEqual(w.reads, 4, 'the repository is asked every time');
  assert.strictEqual(w.saves, 1, 'saved once');
  assert.strictEqual(w.dbReads, 0, 'never read');
  w.repo = file('b');
  w.at += FRESH_MS + 1;
  await w.updater.refresh();
  assert.strictEqual(w.saves, 2, 'a new version is saved');
});

test('repository down: the last good copy stays, and it tries again sooner', async () => {
  const at = BUILT + 86400_000;
  const w = setup({ at, repo: new Error('down'), saved: { body: file('a'), fetchedAt: at - 3600_000 } });
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['a']);
  w.repo = file('b');
  w.at += RETRY_MS + 1;
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['b']);
});

test('database down: the repository is still used', async () => {
  const w = setup({ repo: file('a') });
  w.dbDown = true;
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['a']);
});

test('both down: what shipped stays, and nothing throws', async () => {
  const w = setup({ repo: new Error('down') });
  w.dbDown = true;
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['shipped']);
});

test('never steps back to an older saved copy', async () => {
  const w = setup({ repo: file('new') });
  await w.updater.refresh();
  w.saved = { body: file('old'), fetchedAt: w.at - 1000 };
  w.repo = new Error('down');
  w.at += FRESH_MS + 1;
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['new']);
});

test('a copy saved before this build never replaces what shipped', async () => {
  const w = setup({ at: BUILT + 86400_000, repo: new Error('down'), saved: { body: file('old'), fetchedAt: BUILT - 1 } });
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['shipped']);
});

test('just after a build GitHub may still serve the older file: what shipped stays', async () => {
  const w = setup({ at: BUILT + 60_000, repo: file('maybe-old') });
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['shipped']);
  assert.strictEqual(w.saved, null);
  w.at = BUILT + BUILD_MARGIN_MS + 2;
  w.repo = file('new');
  await w.updater.refresh();
  assert.deepStrictEqual(w.showing, ['new'], 'and it reads as soon as that time is over');
});

for (const [what, body] of [
  ['broken JSON', '[{'],
  ['an empty list', '[]'],
  ['a web page', '<html>'],
  ['a bad date', JSON.stringify([notice('a', { effectiveFrom: '2026-9-1' }), notice('b')])],
  ['half the notices gone', file('a')],
]) {
  test(`refuses ${what} and keeps the notices showing`, async () => {
    const w = setup({ repo: body, shippedCount: 4 });
    await w.updater.refresh();
    assert.deepStrictEqual(w.showing, ['shipped']);
    assert.strictEqual(w.saved, null, 'a refused file is not saved');
    assert.match(w.log.join('\n'), /refused/);
  });
}

test('many requests at once cause one read, and none until the next check is due', async () => {
  const w = setup({ repo: file('a') });
  await Promise.all([w.updater.refresh(), w.updater.refresh(), w.updater.refresh()]);
  await w.updater.refresh();
  assert.strictEqual(w.reads, 1);
});

test('a database call that never answers is given up', async () => {
  await assert.rejects(within(20, new Promise(() => {})), /no answer/);
  assert.strictEqual(await within(1000, Promise.resolve(7)), 7);
});

test('whole path: a repository edit reaches the API in both languages', async () => {
  const shipped = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'advisories.json'), 'utf-8'));
  const added = notice('2026-12-test', {
    trail: 'prau', headline: 'Closed: test landslide', headlineId: 'Tutup: longsor uji coba', status: 'active',
  });
  const repo = http.createServer((_req, res) => res.end(JSON.stringify([...shipped, added])));
  await new Promise((r) => repo.listen(0, '127.0.0.1', r));

  const config = require('../config');
  config.advisories.feedUrl = `http://127.0.0.1:${repo.address().port}/advisories.json`;
  config.advisories.builtAtPath = path.join(tmpDir, 'built-at.json');
  fs.writeFileSync(config.advisories.builtAtPath, JSON.stringify({ builtAt: '2026-01-01T00:00:00Z' }));
  try {
    // The embedded Postgres can need seconds to start on a busy machine, longer
    // than a request waits. Start it first: this test is about the path.
    await require('./submissions').backend();
    const request = require('../routes/test-helper');
    const en = await request('/api/advisories');
    assert.ok(en.body.data.some((a) => a.id === added.id && a.headline === added.headline));
    const id = await request('/api/trails/prau?lang=id');
    assert.ok(JSON.stringify(id.body).includes(added.headlineId), 'the mountain page has the Indonesian notice');
    const health = await request('/api/health');
    assert.strictEqual(health.body.notices.from, 'repository');
    const saved = await require('./submissions').getAdvisoryFeed();
    assert.strictEqual(JSON.parse(saved.body).length, shipped.length + 1);
  } finally {
    config.advisories.feedUrl = null;
    repo.close();
  }
});
