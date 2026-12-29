'use strict';

/**
 * Where visitor submissions live: trail reports, volunteer sign-ups and requests
 * for mountains. Also the last good copy of the closure notices (see
 * live-advisories.js).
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
  // A visitor asks for a mountain that is missing ('new'), or sends what they
  // know about one that is here ('info'). The id is the tracking code.
  `CREATE TABLE IF NOT EXISTS mountain_requests (
     id            TEXT PRIMARY KEY,
     kind          TEXT NOT NULL CHECK (kind IN ('new','info')),
     mountain      TEXT NOT NULL,
     trail_slug    TEXT,
     province      TEXT,
     notes         TEXT,
     source_url    TEXT,
     contact_name  TEXT,
     contact_email TEXT,
     lang          TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','id')),
     status        TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','checking','added','declined')),
     team_note     TEXT,
     created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  'CREATE INDEX IF NOT EXISTS idx_requests_status ON mountain_requests (status, created_at DESC)',
  // Phones and computers where somebody of the team turned alerts on (alerts.js).
  `CREATE TABLE IF NOT EXISTS push_devices (
     endpoint   TEXT PRIMARY KEY,
     p256dh     TEXT NOT NULL,
     auth       TEXT NOT NULL,
     lang       TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','id')),
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  // One row: the key pair that proves a push message is ours. Made once.
  `CREATE TABLE IF NOT EXISTS push_keys (
     id          INTEGER PRIMARY KEY CHECK (id = 1),
     public_key  TEXT NOT NULL,
     private_key TEXT NOT NULL
   )`,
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

/** For the team: those nobody has handled first, then newest first. */
async function listReportsForTeam({ limit = 500 } = {}) {
  const rows = await q(`SELECT * FROM reports ORDER BY (status = 'new') DESC, (status = 'ack') DESC, created_at DESC LIMIT $1`, [limit]);
  return rows.map(rowToReport);
}

/** Returns the row, or null when there is none. */
async function setReportStatus(id, status) {
  const rows = await q('UPDATE reports SET status = $2 WHERE id = $1 RETURNING *', [id, status]);
  return rows[0] ? rowToReport(rows[0]) : null;
}

/** Returns false when there was nothing to delete. */
async function deleteReport(id) {
  const rows = await q('DELETE FROM reports WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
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

const rowToVolunteer = (row) => ({ ...row, interests: asArray(row.interests), created_at: iso(row.created_at) });

/** For the team: those still waiting for a reply first, the longest wait on top. */
async function listVolunteers({ limit = 500 } = {}) {
  const rows = await q(
    `SELECT * FROM volunteers
     ORDER BY (status = 'pending') DESC, CASE WHEN status = 'pending' THEN created_at END ASC, created_at DESC LIMIT $1`,
    [limit]
  );
  return rows.map(rowToVolunteer);
}

/** Returns the row, or null when there is none. */
async function setVolunteerStatus(id, status) {
  const rows = await q('UPDATE volunteers SET status = $2 WHERE id = $1 RETURNING *', [id, status]);
  return rows[0] ? rowToVolunteer(rows[0]) : null;
}

/** Returns false when there was nothing to delete. */
async function deleteVolunteer(id) {
  const rows = await q('DELETE FROM volunteers WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

// --- Requests for mountains -----------------------------------------------------

const rowToRequest = (row) => ({ ...row, created_at: iso(row.created_at), updated_at: iso(row.updated_at) });

async function addRequest(r) {
  await q(
    `INSERT INTO mountain_requests (id, kind, mountain, trail_slug, province, notes, source_url, contact_name, contact_email, lang)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [r.id, r.kind, r.mountain, r.trailSlug, r.province, r.notes, r.sourceUrl, r.contactName, r.contactEmail, r.lang]
  );
}

async function getRequest(id) {
  const rows = await q('SELECT * FROM mountain_requests WHERE id = $1', [id]);
  return rows[0] ? rowToRequest(rows[0]) : null;
}

/** Those that still need work first, then newest first. Optionally only some statuses. */
async function listRequests({ statuses = null, limit = 500 } = {}) {
  const rows = await q(
    `SELECT * FROM mountain_requests WHERE $1::text[] IS NULL OR status = ANY($1::text[])
     ORDER BY (status IN ('new','checking')) DESC, created_at DESC LIMIT $2`,
    [statuses, limit]
  );
  return rows.map(rowToRequest);
}

/** { new: 3, checking: 1, … }, of one kind or of both. */
async function countRequests(kind = null) {
  const rows = await q(
    'SELECT status, COUNT(*)::int AS n FROM mountain_requests WHERE $1::text IS NULL OR kind = $1::text GROUP BY status',
    [kind]
  );
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}

const REQUEST_COLUMNS = { status: 'status', mountain: 'mountain', province: 'province', trailSlug: 'trail_slug', note: 'team_note' };

/** Changes only the given fields. Returns the row, or null when there is none. */
async function updateRequest(id, changes) {
  const params = [id];
  const set = [];
  for (const [key, column] of Object.entries(REQUEST_COLUMNS)) {
    if (changes[key] === undefined) continue;
    params.push(changes[key]);
    set.push(`${column} = $${params.length}`);
  }
  if (!set.length) return getRequest(id);
  const rows = await q(`UPDATE mountain_requests SET ${set.join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`, params);
  return rows[0] ? rowToRequest(rows[0]) : null;
}

/** Returns false when there was nothing to delete. */
async function deleteRequest(id) {
  const rows = await q('DELETE FROM mountain_requests WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

// --- Alerts for the team ----------------------------------------------------------

async function listDevices() {
  return q('SELECT endpoint, p256dh, auth, lang FROM push_devices');
}

async function saveDevice(d) {
  await q(
    `INSERT INTO push_devices (endpoint, p256dh, auth, lang) VALUES ($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang`,
    [d.endpoint, d.p256dh, d.auth, d.lang]
  );
}

async function removeDevice(endpoint) {
  await q('DELETE FROM push_devices WHERE endpoint = $1', [endpoint]);
}

/** The stored key pair. The first caller ever makes it; two at once agree on one. */
async function getPushKeys(make) {
  const read = () => q('SELECT public_key, private_key FROM push_keys WHERE id = 1');
  let rows = await read();
  if (!rows.length) {
    const { publicKey, privateKey } = make();
    await q('INSERT INTO push_keys (id, public_key, private_key) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING', [publicKey, privateKey]);
    rows = await read();
  }
  return { publicKey: rows[0].public_key, privateKey: rows[0].private_key };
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
  listReportsForTeam,
  setReportStatus,
  deleteReport,
  countReports,
  addVolunteer,
  countVolunteers,
  listVolunteers,
  setVolunteerStatus,
  deleteVolunteer,
  addRequest,
  getRequest,
  listRequests,
  countRequests,
  updateRequest,
  deleteRequest,
  listDevices,
  saveDevice,
  removeDevice,
  getPushKeys,
  getAdvisoryFeed,
  saveAdvisoryFeed,
  backend,
};
