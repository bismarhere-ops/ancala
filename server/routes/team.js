'use strict';

/** The private side of requests for mountains: read them all, move them along. */

const express = require('express');
const { z } = require('zod');
const store = require('../lib/submissions');
const { teamOnly } = require('../middleware/team');
const { HttpError } = require('../middleware/error');
const { readCode, trailOf } = require('./requests');

const router = express.Router();
router.use(teamOnly);

const orNull = (max) => z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), z.string().trim().max(max).nullable());

const changeSchema = z
  .object({
    status: z.enum(['new', 'checking', 'added', 'declined']),
    mountain: z.string().trim().min(2).max(80),
    province: orNull(80),
    note: orNull(500),
    trailSlug: orNull(120),
  })
  .partial()
  .strict();

const mapRequest = (r) => ({
  code: r.id,
  kind: r.kind,
  mountain: r.mountain,
  province: r.province,
  notes: r.notes,
  sourceUrl: r.source_url,
  contact: { name: r.contact_name, email: r.contact_email },
  lang: r.lang,
  status: r.status,
  note: r.team_note,
  trail: trailOf(r.trail_slug),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

function codeOf(req) {
  const code = readCode(req.params.code);
  if (!code) throw new HttpError(404, 'No request has this code');
  return code;
}

// GET /api/team/requests
router.get('/requests', async (_req, res, next) => {
  try {
    res.json({ data: (await store.listRequests()).map(mapRequest) });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/team/requests/:code — change the status, the note or the names
router.patch('/requests/:code', async (req, res, next) => {
  try {
    const code = codeOf(req);
    const changes = changeSchema.parse(req.body);
    if (changes.trailSlug && !trailOf(changes.trailSlug)) throw new HttpError(400, `Unknown trail: ${changes.trailSlug}`);
    const row = await store.updateRequest(code, changes);
    if (!row) throw new HttpError(404, 'No request has this code');
    res.json({ data: mapRequest(row) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/team/requests/:code — for spam, or when a visitor asks us to forget them
router.delete('/requests/:code', async (req, res, next) => {
  try {
    if (!(await store.deleteRequest(codeOf(req)))) throw new HttpError(404, 'No request has this code');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
