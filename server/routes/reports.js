'use strict';

const express = require('express');
const { z } = require('zod');
const { nanoid } = require('nanoid');
const { db } = require('../db');
const store = require('../lib/submissions');
const alerts = require('../lib/alerts');
const sendLimit = require('../middleware/send-limit');
const { upload, photoUrl, hasImageSignature, removeFiles } = require('../middleware/upload');
const { HttpError } = require('../middleware/error');

const router = express.Router();

// --- Schemas --------------------------------------------------------------
const createSchema = z.object({
  trailSlug:   z.string().trim().min(1).max(120).optional(),
  type:        z.string().trim().min(2).max(80),
  description: z.string().trim().max(2000).optional(),
  severity:    z.enum(['low', 'medium', 'high']).optional(),
  lat:         z.coerce.number().min(-90).max(90).optional(),
  lng:         z.coerce.number().min(-180).max(180).optional(),
  anonymous:   z.preprocess((v) => v === true || v === 'true' || v === 'on' || v === '1', z.boolean()).optional(),
  reporterName:  z.string().trim().max(120).optional(),
  reporterEmail: z.string().trim().email().max(200).optional(),
});

const listQuery = z.object({
  trailSlug: z.string().trim().max(120).optional(),
  status: z.enum(['new', 'ack', 'resolved']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

// --- Helpers --------------------------------------------------------------
const SELECT_TRAIL = db.prepare('SELECT slug, name FROM trails WHERE slug = ?');

function mapReport(r) {
  const trail = r.trail_slug ? SELECT_TRAIL.get(r.trail_slug) : null;
  return {
    id: r.id,
    trail: trail ? { slug: trail.slug, name: trail.name } : null,
    type: r.type,
    description: r.description,
    severity: r.severity,
    status: r.status,
    location: r.lat != null && r.lng != null ? { lat: r.lat, lng: r.lng } : null,
    // Public endpoint: the email is kept for the team but never published.
    reporter: r.anonymous || !r.reporter_name ? null : { name: r.reporter_name },
    anonymous: !!r.anonymous,
    photos: r.photos,
    createdAt: r.created_at,
  };
}

// --- Routes ---------------------------------------------------------------

// POST /api/reports  (multipart: photos[]) — create a new report
router.post('/', sendLimit(60), upload.array('photos', 4), async (req, res, next) => {
  // Any rejection below must not leave the uploaded files on disk.
  try {
    for (const f of req.files || []) {
      if (!hasImageSignature(f.path, f.mimetype)) {
        throw new HttpError(415, 'Photo content does not match its image type');
      }
    }
    const body = createSchema.parse(req.body);
    const trail = body.trailSlug ? SELECT_TRAIL.get(body.trailSlug) : null;
    if (body.trailSlug && !trail) {
      throw new HttpError(400, `Unknown trail: ${body.trailSlug}`);
    }

    const photos = (req.files || []).map((f) => photoUrl(f.filename));
    const id = `rep_${nanoid(10)}`;
    const anon = !!body.anonymous;

    await store.addReport({
      id,
      trailSlug: body.trailSlug || null,
      type: body.type,
      description: body.description || null,
      severity: body.severity || 'medium',
      lat: body.lat ?? null,
      lng: body.lng ?? null,
      reporterName: anon ? null : body.reporterName || null,
      reporterEmail: anon ? null : body.reporterEmail || null,
      anonymous: anon,
      photos,
    });
    await alerts.tell('report', { id, mountain: trail?.name, severity: body.severity || 'medium' });

    res.status(201).json({
      data: {
        id,
        photos,
        message: 'Report received. Thank you for keeping the forest safer.',
      },
    });
  } catch (err) {
    removeFiles(req.files);
    next(err);
  }
});

// GET /api/reports — list (most recent first)
router.get('/', async (req, res, next) => {
  try {
    const q = listQuery.parse(req.query);
    const rows = await store.listReports({
      trailSlug: q.trailSlug,
      status: q.status,
      limit: q.limit ?? 20,
      offset: q.offset ?? 0,
    });
    res.json({ data: rows.map(mapReport) });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/:id — single
router.get('/:id', async (req, res, next) => {
  try {
    const row = await store.getReport(String(req.params.id));
    if (!row) throw new HttpError(404, 'Report not found');
    res.json({ data: mapReport(row) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
