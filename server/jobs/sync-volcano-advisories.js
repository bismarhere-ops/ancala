'use strict';

/**
 * Generates volcano advisories from official PVMBG alert levels.
 *
 *   node server/jobs/sync-volcano-advisories.js            # write changes
 *   node server/jobs/sync-volcano-advisories.js --dry-run  # report only
 *
 * The mapping from alert level to advisory is deterministic and encodes the
 * closure policy once:
 *   1 Normal   -> no advisory
 *   2 Waspada  -> warning (heightened activity; summit zone may be restricted)
 *   3 Siaga    -> danger  (climbing restricted)
 *   4 Awas     -> danger  (do not approach)
 *   null       -> no advisory (level unverified; the trail's conditional access
 *                 status already tells hikers to check PVMBG)
 *
 * Input is server/data/volcano-levels.json. This job OWNS only advisories whose
 * id begins with "auto-pvmbg-"; hand-written advisories are never touched. Each
 * run fully rebuilds the auto set, so a level dropping back to Normal/null
 * removes its advisory automatically.
 *
 * With --fetch, levels are first read from MAGMA Indonesia's public
 * "Tingkat Aktivitas" page (PVMBG's official list of every volcano's level)
 * and written to volcano-levels.json. If the page cannot be read, or does not
 * look like the list it should be (too few volcanoes, a watched volcano
 * missing), nothing is changed: the previous levels stay, their "last checked"
 * dates stop moving, and the site's stale-data warning takes over.
 *
 * A hand-written volcanic advisory may declare the level it describes
 * ("pvmbgLevel": 2). When MAGMA still shows that level, the job only refreshes
 * its checkedAt date and adds no duplicate. When MAGMA shows a higher level, an
 * automatic advisory is added so the more severe one shows. When it shows a
 * lower level, the hand-written one is left for a person to review.
 */

const fs = require('fs');
const path = require('path');
const { parseRecords } = require('../lib/csv');
const { validate } = require('../lib/advisories');

const ROOT = path.resolve(__dirname, '..', '..');
const LEVELS_PATH = path.join(ROOT, 'server', 'data', 'volcano-levels.json');
const ADVISORIES_PATH = path.join(ROOT, 'server', 'data', 'advisories.json');
const MOUNTAINS_CSV = path.join(ROOT, 'server', 'data', 'mountains.csv');

const AUTO_PREFIX = 'auto-pvmbg-';
const MAGMA_URL = 'https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas';
const SOURCE = MAGMA_URL;

/** Our trail slug -> the volcano's name on MAGMA. */
const MAGMA_NAMES = {
  agung: 'Agung',
  arjuno: 'Arjuno Welirang',
  welirang: 'Arjuno Welirang',
  batur: 'Batur',
  bromo: 'Bromo',
  ciremai: 'Ciremai',
  dempo: 'Dempo',
  gede: 'Gede',
  pangrango: 'Gede', // same volcano and park as Gede
  guntur: 'Guntur',
  ijen: 'Ijen',
  inerie: 'Inierie',
  kelud: 'Kelud',
  kerinci: 'Kerinci',
  lemongan: 'Lamongan',
  merapi: 'Merapi',
  papandayan: 'Papandayan',
  raung: 'Raung',
  rinjani: 'Rinjani',
  salak: 'Salak',
  semeru: 'Semeru',
  sinabung: 'Sinabung',
  sindoro: 'Sundoro',
  slamet: 'Slamet',
  sumbing: 'Sumbing',
  tambora: 'Tambora',
};

const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };

/**
 * Reads MAGMA's level page into { "Merapi": 3, ... }. Returns null when the
 * page does not look like the list (so a redesign never wipes our data).
 */
function parseLevels(htmlText) {
  const text = String(htmlText)
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const start = lines.findIndex((l) => /^Daftar Tingkat Aktivitas/i.test(l));
  if (start < 0) return null;

  const byName = {};
  let level = null;
  for (let i = start; i < lines.length; i += 1) {
    const heading = /^Level (IV|III|II|I) \(/.exec(lines[i]);
    if (heading) {
      level = ROMAN[heading[1]];
      continue;
    }
    // A volcano row is "Name - Province", followed by its report link.
    const row = /^(.+?) - .+$/.exec(lines[i]);
    if (row && level && /^Lihat laporan$/i.test(lines[i + 1] || '')) byName[row[1].trim()] = level;
  }

  const names = Object.keys(byName);
  const watched = new Set(Object.values(MAGMA_NAMES));
  const missing = [...watched].filter((n) => !(n in byName));
  if (names.length < 40 || missing.length) return null;
  return byName;
}

/** MAGMA name levels -> our slug levels. */
function toSlugLevels(byName) {
  return Object.fromEntries(Object.entries(MAGMA_NAMES).map(([slug, name]) => [slug, byName[name] ?? null]));
}

/** Today's date in Jakarta, YYYY-MM-DD. */
function jakartaDay(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
}

async function fetchLevels({ fetchImpl = fetch, now = new Date() } = {}) {
  const res = await fetchImpl(MAGMA_URL, {
    headers: { 'user-agent': 'forest-guardian-advisory-sync', accept: 'text/html' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`MAGMA answered ${res.status}`);
  const byName = parseLevels(await res.text());
  if (!byName) throw new Error('MAGMA page did not look like the level list; nothing changed');
  return { levels: toSlugLevels(byName), checkedAt: jakartaDay(now) };
}

// Alert level -> advisory shape, in English and Indonesian (…Id). Levels 1 and
// null intentionally absent.
const LEVEL_ADVISORY = {
  2: {
    severity: 'warning',
    headline: 'PVMBG alert level II (Waspada) — heightened activity',
    detail:
      'Authorities report heightened volcanic activity. The summit and crater zone may be off-limits; check the current exclusion radius before you travel.',
    headlineId: 'PVMBG Level II (Waspada): aktivitas meningkat',
    detailId:
      'Pihak berwenang melaporkan aktivitas gunung api meningkat. Puncak dan area kawah mungkin terlarang; cek radius larangan terbaru sebelum berangkat.',
  },
  3: {
    severity: 'danger',
    headline: 'PVMBG alert level III (Siaga) — climbing restricted',
    detail:
      'Access is typically restricted at Siaga. Do not approach the summit until the level is lowered.',
    headlineId: 'PVMBG Level III (Siaga): pendakian dibatasi',
    detailId:
      'Akses biasanya dibatasi pada level Siaga. Jangan mendekati puncak sampai levelnya diturunkan.',
  },
  4: {
    severity: 'danger',
    headline: 'PVMBG alert level IV (Awas) — do not approach',
    detail:
      'Highest alert level. Evacuation zones may be in force. Do not attempt this volcano.',
    headlineId: 'PVMBG Level IV (Awas): jangan mendekat',
    detailId:
      'Level tertinggi. Zona evakuasi mungkin berlaku. Jangan mendaki gunung ini.',
  },
};

/** Builds the advisory object for a volcano at a given level, or null. */
function levelToAdvisory(slug, level, checkedAt = null) {
  const spec = LEVEL_ADVISORY[level];
  if (!spec) return null;
  return {
    id: `${AUTO_PREFIX}${slug}`,
    trail: slug,
    type: 'volcanic',
    severity: spec.severity,
    headline: spec.headline,
    detail: spec.detail,
    headlineId: spec.headlineId,
    detailId: spec.detailId,
    status: 'active',
    effectiveFrom: null,
    effectiveUntil: null,
    source: SOURCE,
    ...(checkedAt ? { checkedAt } : {}),
  };
}

/** Valid trail slugs, read from the dataset so a typo in levels is caught. */
function knownSlugs() {
  const rows = parseRecords(fs.readFileSync(MOUNTAINS_CSV, 'utf-8'));
  return new Set(rows.map((r) => r.id));
}

/**
 * Rebuilds the auto-managed advisories from levels and merges them with the
 * hand-written ones. Pure over its inputs; returns the next advisories array.
 */
function rebuild(existing, levels, slugs, checkedAt = null) {
  const auto = [];
  const skipped = [];
  const notes = [];

  // Hand-written volcanic advisories that state which level they describe.
  const declared = new Map(
    existing
      .filter((a) => !a.id.startsWith(AUTO_PREFIX) && a.type === 'volcanic' && Number.isInteger(a.pvmbgLevel))
      .map((a) => [a.trail, a])
  );

  const handWritten = existing
    .filter((a) => !a.id.startsWith(AUTO_PREFIX))
    .map((a) => {
      const level = levels[a.trail];
      if (checkedAt && declared.get(a.trail) === a && level === a.pvmbgLevel) return { ...a, checkedAt };
      return a;
    });

  for (const [slug, level] of Object.entries(levels)) {
    if (level == null) continue;
    if (!slugs.has(slug)) {
      skipped.push(slug);
      continue;
    }
    const manual = declared.get(slug);
    if (manual && level <= manual.pvmbgLevel) {
      if (level < manual.pvmbgLevel) notes.push(`${slug}: MAGMA shows level ${level}, "${manual.id}" says ${manual.pvmbgLevel} — review it`);
      continue;
    }
    const advisory = levelToAdvisory(slug, level, checkedAt);
    if (advisory) {
      validate(advisory, 0); // never write a malformed entry
      auto.push(advisory);
    }
  }

  return { next: [...handWritten, ...auto], autoCount: auto.length, skipped, notes };
}

function generate({ levelsPath = LEVELS_PATH, advisoriesPath = ADVISORIES_PATH, dryRun = false } = {}) {
  const file = JSON.parse(fs.readFileSync(levelsPath, 'utf-8'));
  const levels = file.levels || {};
  const existing = JSON.parse(fs.readFileSync(advisoriesPath, 'utf-8'));

  const { next, autoCount, skipped, notes } = rebuild(existing, levels, knownSlugs(), file.checkedAt || null);

  const before = JSON.stringify(existing);
  const after = JSON.stringify(next);
  const changed = before !== after;

  if (changed && !dryRun) {
    fs.writeFileSync(advisoriesPath, `${JSON.stringify(next, null, 2)}\n`);
  }

  return { changed, autoCount, skipped, notes, next };
}

/** Writes fetched levels to the levels file, keeping its comment. */
function writeLevels(fetched, levelsPath = LEVELS_PATH) {
  const current = JSON.parse(fs.readFileSync(levelsPath, 'utf-8'));
  const next = { _comment: current._comment, source: MAGMA_URL, checkedAt: fetched.checkedAt, levels: fetched.levels };
  fs.writeFileSync(levelsPath, `${JSON.stringify(next, null, 2)}\n`);
}

module.exports = { levelToAdvisory, rebuild, generate, parseLevels, toSlugLevels, fetchLevels, writeLevels, MAGMA_NAMES, AUTO_PREFIX };

if (require.main === module) {
  /* eslint-disable no-console */
  (async () => {
    const dryRun = process.argv.includes('--dry-run');
    if (process.argv.includes('--fetch')) {
      try {
        const fetched = await fetchLevels();
        const active = Object.entries(fetched.levels).filter(([, l]) => l >= 2);
        console.log(`MAGMA: ${active.map(([s, l]) => `${s}=${l}`).join(', ') || 'all watched volcanoes Normal'}`);
        if (!dryRun) writeLevels(fetched);
      } catch (err) {
        // Keep yesterday's levels; the stale warning on the site covers the gap.
        console.log(`::warning::Volcano levels not updated: ${err.message}`);
      }
    }
    const res = generate({ dryRun });
    console.log(`Volcano advisories: ${res.autoCount} active from PVMBG levels`);
    if (res.skipped.length) console.log(`  skipped unknown slugs: ${res.skipped.join(', ')}`);
    for (const n of res.notes) console.log(`::warning::${n}`);
    console.log(res.changed ? (dryRun ? '  would update advisories.json' : '  advisories.json updated') : '  no change');
  })();
  /* eslint-enable no-console */
}
