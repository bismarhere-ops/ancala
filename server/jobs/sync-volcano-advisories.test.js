'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { levelToAdvisory, rebuild, generate, parseLevels, toSlugLevels, fetchLevels, MAGMA_NAMES, AUTO_PREFIX } = require('./sync-volcano-advisories');

const SLUGS = new Set(['semeru', 'merapi', 'kelud']);

// --- level -> advisory ----------------------------------------------------

test('level 1 (Normal) and null produce no advisory', () => {
  assert.strictEqual(levelToAdvisory('merapi', 1), null);
  assert.strictEqual(levelToAdvisory('merapi', null), null);
});

test('level 2 (Waspada) is a warning', () => {
  const a = levelToAdvisory('merapi', 2);
  assert.strictEqual(a.severity, 'warning');
  assert.strictEqual(a.type, 'volcanic');
  assert.strictEqual(a.id, 'auto-pvmbg-merapi');
});

test('levels 3 and 4 are danger', () => {
  assert.strictEqual(levelToAdvisory('merapi', 3).severity, 'danger');
  assert.strictEqual(levelToAdvisory('merapi', 4).severity, 'danger');
});

// --- merge safety ---------------------------------------------------------

test('rebuild preserves hand-written advisories', () => {
  const existing = [
    { id: 'semeru-fire-manual', trail: 'semeru', type: 'fire', severity: 'danger', headline: 'x' },
  ];
  const { next } = rebuild(existing, { merapi: 3 }, SLUGS);
  assert.ok(next.some((a) => a.id === 'semeru-fire-manual'), 'hand-written entry kept');
  assert.ok(next.some((a) => a.id === 'auto-pvmbg-merapi'), 'auto entry added');
});

test('rebuild replaces stale auto entries when a level drops', () => {
  const existing = [{ id: 'auto-pvmbg-merapi', trail: 'merapi', type: 'volcanic', severity: 'danger', headline: 'old' }];
  // Merapi back to Normal -> its auto advisory should disappear.
  const { next, autoCount } = rebuild(existing, { merapi: 1 }, SLUGS);
  assert.strictEqual(autoCount, 0);
  assert.strictEqual(next.length, 0);
});

test('rebuild skips unknown slugs instead of emitting bad data', () => {
  const { next, skipped } = rebuild([], { 'not-a-volcano': 4 }, SLUGS);
  assert.deepStrictEqual(skipped, ['not-a-volcano']);
  assert.strictEqual(next.length, 0);
});

// --- generate() over real files ------------------------------------------

test('generate writes advisories.json only when it changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'volc-'));
  const levelsPath = path.join(dir, 'levels.json');
  const advPath = path.join(dir, 'advisories.json');
  fs.writeFileSync(levelsPath, JSON.stringify({ levels: { kelud: 3 } }));
  fs.writeFileSync(advPath, '[]\n');

  const first = generate({ levelsPath, advisoriesPath: advPath });
  assert.strictEqual(first.changed, true);
  assert.strictEqual(first.autoCount, 1);
  const written = JSON.parse(fs.readFileSync(advPath, 'utf-8'));
  assert.strictEqual(written[0].id, 'auto-pvmbg-kelud');
  assert.strictEqual(written[0].severity, 'danger');

  // Running again with the same level is a no-op.
  const second = generate({ levelsPath, advisoriesPath: advPath });
  assert.strictEqual(second.changed, false);

  fs.rmSync(dir, { recursive: true, force: true });
});

test('the committed advisories match the committed levels', () => {
  // The sync job commits both files together, so regenerating changes nothing.
  const res = generate({ dryRun: true });
  assert.strictEqual(res.changed, false, 'advisories.json is out of step with volcano-levels.json');
});

// --- MAGMA page parsing -----------------------------------------------------

/** A page shaped like MAGMA's level list, with every watched volcano. */
function magmaPage(levelOf = {}) {
  const names = [...new Set(Object.values(MAGMA_NAMES))];
  // Pad to a realistic size with volcanoes we do not watch.
  for (let i = 0; names.length < 45; i += 1) names.push(`Other ${i}`);
  const rows = { 1: [], 2: [], 3: [], 4: [] };
  for (const n of names) rows[levelOf[n] || 1].push(`<tr><td>${n} - Somewhere <a href="#">Lihat laporan</a></td></tr>`);
  const block = (lvl, roman, word) => `<tr><td><a>Level ${roman} (${word})</a></td></tr>${rows[lvl].join('')}`;
  return `<h4>Tingkat Aktivitas</h4><div>0</div><div>Level IV (Awas)</div>
    <table><tr><th>Daftar Tingkat Aktivitas Gunung Api</th></tr>
    ${block(4, 'IV', 'Awas')}${block(3, 'III', 'Siaga')}${block(2, 'II', 'Waspada')}${block(1, 'I', 'Normal')}</table>`;
}

test('parseLevels reads each volcano under its level heading', () => {
  const byName = parseLevels(magmaPage({ Semeru: 3, Bromo: 2, 'Arjuno Welirang': 2 }));
  assert.strictEqual(byName.Semeru, 3);
  assert.strictEqual(byName.Bromo, 2);
  assert.strictEqual(byName.Kelud, 1);
  const slugs = toSlugLevels(byName);
  assert.strictEqual(slugs.arjuno, 2);
  assert.strictEqual(slugs.welirang, 2);
  assert.strictEqual(slugs.sindoro, 1, 'MAGMA calls it Sundoro');
});

test('parseLevels refuses a page that is not the full list', () => {
  assert.strictEqual(parseLevels('<html>Maintenance</html>'), null);
  assert.strictEqual(parseLevels(magmaPage().replace('Semeru - Somewhere', 'Smeru - Somewhere')), null, 'a watched volcano went missing');
});

test('fetchLevels fails loudly instead of returning bad data', async () => {
  const bad = async () => ({ ok: true, text: async () => '<html>new design</html>' });
  await assert.rejects(fetchLevels({ fetchImpl: bad }), /did not look like/);
  const down = async () => ({ ok: false, status: 503 });
  await assert.rejects(fetchLevels({ fetchImpl: down }), /503/);
  const good = async () => ({ ok: true, text: async () => magmaPage({ Merapi: 3 }) });
  const res = await fetchLevels({ fetchImpl: good, now: new Date('2026-12-05T20:00:00Z') });
  assert.strictEqual(res.levels.merapi, 3);
  assert.strictEqual(res.checkedAt, '2026-12-06', 'Jakarta date, not UTC');
});

// --- hand-written volcano notices ---------------------------------------------

test('a hand-written notice for the same level is refreshed, not duplicated', () => {
  const manual = { id: 'm-merapi', trail: 'merapi', type: 'volcanic', severity: 'danger', headline: 'x', pvmbgLevel: 3, checkedAt: '2026-01-01' };
  const { next } = rebuild([manual], { merapi: 3 }, SLUGS, '2026-12-05');
  assert.deepStrictEqual(next.map((a) => a.id), ['m-merapi']);
  assert.strictEqual(next[0].checkedAt, '2026-12-05');
});

test('a higher MAGMA level adds an automatic notice; a lower one is flagged for review', () => {
  const manual = { id: 'm-kelud', trail: 'kelud', type: 'volcanic', severity: 'warning', headline: 'x', pvmbgLevel: 2, checkedAt: '2026-01-01' };
  const up = rebuild([manual], { kelud: 3 }, SLUGS, '2026-12-05');
  assert.ok(up.next.some((a) => a.id === 'auto-pvmbg-kelud' && a.severity === 'danger'));
  assert.strictEqual(up.next.find((a) => a.id === 'm-kelud').checkedAt, '2026-01-01', 'not confirmed, so not refreshed');
  const down = rebuild([manual], { kelud: 1 }, SLUGS, '2026-12-05');
  assert.strictEqual(down.next.length, 1);
  assert.match(down.notes[0], /review/);
});

test('every auto advisory targets a real trail slug', () => {
  // Guard: the levels file must not list a volcano slug the dataset lacks.
  const levels = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'volcano-levels.json'), 'utf-8')).levels;
  const rows = require('../lib/csv').parseRecords(
    fs.readFileSync(path.join(__dirname, '..', 'data', 'mountains.csv'), 'utf-8')
  );
  const slugs = new Set(rows.map((r) => r.id));
  const unknown = Object.keys(levels).filter((s) => !slugs.has(s));
  assert.deepStrictEqual(unknown, [], `volcano-levels.json lists unknown slugs: ${unknown.join(', ')}`);
});

void AUTO_PREFIX;
