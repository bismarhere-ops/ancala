'use strict';

/**
 * Where visitor submissions live: trail reports and volunteer sign-ups. Also
 * the last good copy of the closure notices (see live-advisories.js).
 *
 * - Production: Neon Postgres, when NETLIFY_DATABASE_URL (set by Netlify's
 *   Neon / Netlify DB extension) or DATABASE_URL is present. Unlike the
 *   function's /tmp folder, Neon keeps the data across restarts and deploys.
 * - Everywhere else: PGlite, the same Postgres running embedded in Node, so
 *   one set of SQL works in both. Tests use it in memory; local development
 *   keeps a folder on disk (config.submissions.dir).
 *
 * Mountain data does not live here: it stays in SQLite, rebuilt from the
 * repository's data files on every start.
 */

const config = require('../config');

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS reports (
     id             TEXT PRIMARY KEY,
     trail_slug     TEXT,
     type           TEXT NOT NULL,
     description    TEXT,
     severity       TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high')),
     status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','ack','resolved')),
     lat            DOUBLE PRECISION,
     lng            DOUBLE PRECISION,
     reporter_name  TEXT,
     reporter_email TEXT,
     anonymous      BOOLEAN NOT NULL DEFAULT FALSE,
     photos         JSONB NOT NULL DEFAULT '[]',
     created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  'CREATE INDEX IF NOT EXISTS idx_reports_created ON reports (created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_reports_trail ON reports (trail_slug)',
  `CREATE TABLE IF NOT EXISTS volunteers (
     id         TEXT PRIMARY KEY,
     name       TEXT NOT NULL,
     email      TEXT NOT NULL,
     phone      TEXT,
     region     TEXT,
     interests  JSONB NOT NULL DEFAULT '[]',
     status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','active','paused')),
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  // One sign-up per address, whatever its capitalisation.
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_volunteers_email ON volunteers (lower(email))',
  // One row: advisories.json as last read from the repository.
  `CREATE TABLE IF NOT EXISTS advisory_feed (
     id         INTEGER PRIMARY KEY CHECK (id = 1),
     body       TEXT NOT NULL,
     fetched_at TIMESTAMPTZ NOT NULL
   )`,
];

function databaseUrl() {
  return process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL || null;
}

let ready = null;

/** Connects once per process and makes sure the tables exist. */
function connect() {
  if (ready) return ready;
  ready = (async () => {
    const url = databaseUrl();
    let query;
    let kind;
    if (url) {
      // Plain require (not import()) so Netlify's bundler sees and ships the package.
      const { neon } = require('@neondatabase/serverless');
      const sql = neon(url);
      query = (text, params = []) => sql.query(text, params);
      kind = 'neon';
    } else {
      let PGlite;
      try {
        ({ PGlite } = require('@electric-sql/pglite'));
      } catch (err) {
        // Left out on Vercel, so a missing setting is an error there instead of
        // reports that vanish when the function restarts.
        if (err.code !== 'MODULE_NOT_FOUND') throw err;
        throw new Error('DATABASE_URL is not set: reports and sign-ups have nowhere to go');
      }
      const pg = config.submissions.dir ? new PGlite(config.submissions.dir) : new PGlite();
      query = async (text, params = []) => (await pg.query(text, params)).rows;
      kind = 'pglite';
    }
    for (const statement of SCHEMA) await query(statement);
    return { query, kind };
  })();
  // A failed connection is retried on the next request instead of sticking.
  ready.catch(() => {
    ready = null;
  });
  return ready;
}

async function q(text, params) {
  const { query } = await connect();
  return query(text, params);
}

const iso = (v) => (v instanceof Date ? v.toISOString() : v);
const asArray = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? JSON.parse(v || '[]') : []);

// --- Reports ----------------------------------------------------------------

async function addReport(r) {
  await q(
    `INSERT INTO reports (id, trail_slug, type, description, severity, lat, lng,
                          reporter_name, reporter_email, anonymous, photos)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
    [
      r.id,
      r.trailSlug,
      r.type,
      r.description,
      r.severity,
      r.lat,
      r.lng,
      r.reporterName,
      r.reporterEmail,
      r.anonymous,
      JSON.stringify(r.photos),
    ]
  );
}

function rowToReport(row) {
  return { ...row, photos: asArray(row.photos), created_at: iso(row.created_at) };
}

async function listReports({ trailSlug, status, limit = 20, offset = 0 } = {}) {
  const where = [];
  const params = [];
  if (trailSlug) {
    params.push(trailSlug);
    where.push(`trail_slug = $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`status = $${params.length}`);
  }
  params.push(limit, offset);
  const rows = await q(
    `SELECT * FROM reports ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return rows.map(rowToReport);
}

async function getReport(id) {
  const rows = await q('SELECT * FROM reports WHERE id = $1', [id]);
  return rows[0] ? rowToReport(rows[0]) : null;
}

async function countReports() {
  const rows = await q('SELECT COUNT(*)::int AS n FROM reports');
  return rows[0].n;
}

// --- Volunteers ---------------------------------------------------------------

/** Adds a volunteer. Returns false when the email is already registered. */
async function addVolunteer(v) {
  try {
    await q(
      `INSERT INTO volunteers (id, name, email, phone, region, interests)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [v.id, v.name, v.email, v.phone, v.region, JSON.stringify(v.interests)]
    );
    return true;
  } catch (err) {
    if (err && err.code === '23505') return false; // unique_violation
    throw err;
  }
}

async function countVolunteers(statuses) {
  const rows = await q('SELECT COUNT(*)::int AS n FROM volunteers WHERE status = ANY($1::text[])', [statuses]);
  return rows[0].n;
}

// --- Closure notices ----------------------------------------------------------

/** The stored notices file: { body, fetchedAt (ms) }, or null before the first save. */
async function getAdvisoryFeed() {
  const rows = await q('SELECT body, fetched_at FROM advisory_feed WHERE id = 1');
  return rows[0] ? { body: rows[0].body, fetchedAt: new Date(rows[0].fetched_at).getTime() } : null;
}

/** Saves the notices file, unless another instance already saved a newer read. */
async function saveAdvisoryFeed({ body, fetchedAt }) {
  await q(
    `INSERT INTO advisory_feed (id, body, fetched_at) VALUES (1, $1, $2::timestamptz)
     ON CONFLICT (id) DO UPDATE SET body = excluded.body, fetched_at = excluded.fetched_at
     WHERE advisory_feed.fetched_at < excluded.fetched_at`,
    [body, new Date(fetchedAt).toISOString()]
  );
}

/** Which backend is in use, for the health check. Never includes the URL. */
async function backend() {
  return (await connect()).kind;
}

module.exports = {
  addReport,
  listReports,
  getReport,
  countReports,
  addVolunteer,
  countVolunteers,
  getAdvisoryFeed,
  saveAdvisoryFeed,
  backend,
};
