'use strict';

/**
 * Requests for mountains: anyone asks for one that is missing, or sends what
 * they know about one that is here, and follows it with a tracking code.
 *
 * What a visitor writes is never published by itself. The public list has only
 * requests the team has started on; the free text, name and email never leave
 * the team page (routes/team.js).
 */

const crypto = require('crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { db } = require('../db');
const store = require('../lib/submissions');
const config = require('../config');
const { HttpError } = require('../middleware/error');

const router = express.Router();

const PUBLIC_STATUSES = ['checking', 'added'];

const blank = (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optional = (schema) => z.preprocess(blank, schema.optional());

const createSchema = z
  .object({
    kind: z.enum(['new', 'info']),
    mountain: optional(z.string().trim().min(2).max(80)),
    trailSlug: optional(z.string().trim().max(120)),
    province: optional(z.string().trim().max(80)),
    notes: optional(z.string().trim().max(2000)),
    // Only web addresses: the team clicks these.
    sourceUrl: optional(z.string().trim().url().max(500).regex(/^https?:\/\//i)),
    name: optional(z.string().trim().max(120)),
    email: optional(z.string().trim().email().max(200)),
    lang: z.enum(['en', 'id']).default('en'),
    // A field people never see; programs that fill in every field do.
    website: z.string().max(500).optional(),
  })
  .superRefine((v, ctx) => {
    const need = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (v.kind === 'new' && !v.mountain) need('mountain', 'Name the mountain');
    if (v.kind === 'info' && !v.trailSlug) need('trailSlug', 'Choose the mountain');
    if (v.kind === 'info' && !v.notes) need('notes', 'Tell us what is missing or wrong');
  });

// --- Tracking codes -----------------------------------------------------------

// No 0/O, 1/I/L: people read these out loud and copy them by hand.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function newCode() {
  const c = Array.from({ length: 8 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
  return `FG-${c.slice(0, 4)}-${c.slice(4)}`;
}

/** "fg 7k3f9qxm" and "7K3F-9QXM" both mean FG-7K3F-9QXM. Null if it cannot be one. */
function readCode(typed) {
  const c = String(typed).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^FG(?=.{8}$)/, '');
  return new RegExp(`^[${ALPHABET}]{8}$`).test(c) ? `FG-${c.slice(0, 4)}-${c.slice(4)}` : null;
}

// --- What the public may see ----------------------------------------------------

const TRAIL = db.prepare('SELECT slug, name FROM trails WHERE slug = ?');
const trailOf = (slug) => (slug && TRAIL.get(slug)) || null;

/** For the holder of the code: their own request, without contact details. */
function mapTracked(r) {
  return {
    code: r.id,
    kind: r.kind,
    mountain: r.mountain,
    status: r.status,
    note: r.team_note,
    trail: trailOf(r.trail_slug),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** "Gunung Raya", "gn. raya" and "Mount Raya" are one mountain. */
const mountainKey = (name) =>
  name.toLowerCase().replace(/^\s*(?:gunung|gn|gng|mount|mt)\b[.\s]*/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** One line per missing mountain, however many people asked for it. */
function board(rows) {
  const lines = new Map();
  for (const r of rows) {
    if (r.kind !== 'new') continue;
    const key = mountainKey(r.mountain);
    const line = lines.get(key);
    if (!line) {
      lines.set(key, {
        mountain: r.mountain,
        province: r.province,
        status: r.status,
        trail: trailOf(r.trail_slug),
        people: 1,
        updatedAt: r.updated_at,
      });
      continue;
    }
    line.people += 1;
    line.province ??= r.province;
    line.trail ??= trailOf(r.trail_slug);
    if (r.status === 'added') line.status = 'added';
    if (r.updated_at > line.updatedAt) line.updatedAt = r.updated_at;
  }
  return [...lines.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// --- Routes ---------------------------------------------------------------------

// Enough for a group at one basecamp's Wi-Fi, too few to flood the list.
const sendLimit = rateLimit({
  windowMs: 60 * 60_000,
  max: config.env === 'test' ? 10_000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many requests from this connection. Try again in an hour.' },
});

// POST /api/requests — ask for a mountain, or send information about one
router.post('/', sendLimit, async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const trail = body.kind === 'info' ? trailOf(body.trailSlug) : null;
    if (body.kind === 'info' && !trail) throw new HttpError(400, `Unknown trail: ${body.trailSlug}`);

    const id = newCode();
    // A filled-in hidden field means a program. It gets the same answer, so it
    // learns nothing, and nothing is stored.
    if (!body.website) {
      await store.addRequest({
        id,
        kind: body.kind,
        mountain: trail ? trail.name : body.mountain,
        trailSlug: trail ? trail.slug : null,
        province: body.province ?? null,
        notes: body.notes ?? null,
        sourceUrl: body.sourceUrl ?? null,
        contactName: body.name ?? null,
        contactEmail: body.email ?? null,
        lang: body.lang,
      });
    }
    res.status(201).json({ data: { code: id, status: 'new', mountain: trail ? trail.name : body.mountain } });
  } catch (err) {
    next(err);
  }
});

// GET /api/requests — the public list: only what the team has started on
router.get('/', async (_req, res, next) => {
  try {
    const [rows, counts] = await Promise.all([store.listRequests({ statuses: PUBLIC_STATUSES }), store.countRequests()]);
    res.json({ data: board(rows), waiting: counts.new ?? 0 });
  } catch (err) {
    next(err);
  }
});

// GET /api/requests/:code — follow one request
router.get('/:code', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const code = readCode(req.params.code);
    const row = code && (await store.getRequest(code));
    if (!row) throw new HttpError(404, 'No request has this code');
    res.json({ data: mapTracked(row) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.readCode = readCode;
module.exports.newCode = newCode;
module.exports.trailOf = trailOf;
