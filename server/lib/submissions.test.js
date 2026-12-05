'use strict';

const test = require('node:test');
const assert = require('node:assert');

// No database URL and NODE_ENV=test: the store runs on in-memory Postgres.
process.env.NODE_ENV = 'test';
delete process.env.DATABASE_URL;
delete process.env.NETLIFY_DATABASE_URL;

const store = require('./submissions');

test('uses embedded Postgres when no database URL is set', async () => {
  assert.strictEqual(await store.backend(), 'pglite');
});

test('reports: saved, listed newest first, filtered, counted', async () => {
  const base = { type: 'Fallen tree', description: null, severity: 'high', lat: null, lng: null, reporterName: null, reporterEmail: null, anonymous: true };
  await store.addReport({ ...base, id: 'rep_a', trailSlug: 'semeru', photos: ['/uploads/a.jpg'] });
  await new Promise((r) => setTimeout(r, 5));
  await store.addReport({ ...base, id: 'rep_b', trailSlug: 'bromo', photos: [] });

  const all = await store.listReports();
  assert.deepStrictEqual(all.map((r) => r.id), ['rep_b', 'rep_a']);
  assert.deepStrictEqual(all[1].photos, ['/uploads/a.jpg']);
  assert.match(all[0].created_at, /^\d{4}-\d{2}-\d{2}T/);
  assert.deepStrictEqual((await store.listReports({ trailSlug: 'semeru' })).map((r) => r.id), ['rep_a']);
  assert.strictEqual((await store.getReport('rep_a')).anonymous, true);
  assert.strictEqual(await store.getReport('nope'), null);
  assert.strictEqual(await store.countReports(), 2);
});

test('volunteers: one sign-up per email, whatever the capitals', async () => {
  const v = { name: 'Ana', phone: null, region: null, interests: ['cleanup'] };
  assert.strictEqual(await store.addVolunteer({ ...v, id: 'vol_1', email: 'ana@example.com' }), true);
  assert.strictEqual(await store.addVolunteer({ ...v, id: 'vol_2', email: 'ANA@Example.com' }), false);
  assert.strictEqual(await store.countVolunteers(['pending']), 1);
  assert.strictEqual(await store.countVolunteers(['active']), 0);
});
