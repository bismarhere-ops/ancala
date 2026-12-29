'use strict';

/**
 * The private side: read sign-ups, reports and requests for mountains, move them along,
 * and turn alerts on for a phone or computer.
 */

const express = require('express');
const { z } = require('zod');
const store = require('../lib/submissions');
const alerts = require('../lib/alerts');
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
    const [rows, counts] = await Promise.all([store.listRequests(), store.countRequests()]);
    // The list stops at a few hundred; the counts say so when it does.
    res.json({ data: { list: rows.map(mapRequest), counts } });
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

// --- Volunteer sign-ups -----------------------------------------------------------

const VOLUNTEER_STATUSES = ['pending', 'confirmed', 'active', 'paused'];

const mapVolunteer = (v) => ({
  id: v.id,
  name: v.name,
  email: v.email,
  phone: v.phone,
  region: v.region,
  interests: v.interests,
  status: v.status,
  createdAt: v.created_at,
});

// GET /api/team/volunteers
router.get('/volunteers', async (_req, res, next) => {
  try {
    const [rows, total] = await Promise.all([store.listVolunteers(), store.countVolunteers(VOLUNTEER_STATUSES)]);
    res.json({ data: { list: rows.map(mapVolunteer), total } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/team/volunteers/:id
router.patch('/volunteers/:id', async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(VOLUNTEER_STATUSES) }).strict().parse(req.body);
    const row = await store.setVolunteerStatus(String(req.params.id), status);
    if (!row) throw new HttpError(404, 'This sign-up is no longer there');
    res.json({ data: mapVolunteer(row) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/team/volunteers/:id — when somebody asks us to forget them
router.delete('/volunteers/:id', async (req, res, next) => {
  try {
    if (!(await store.deleteVolunteer(String(req.params.id)))) throw new HttpError(404, 'This sign-up is no longer there');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// --- Trail reports ------------------------------------------------------------------

const mapReport = (r) => ({
  id: r.id,
  trail: trailOf(r.trail_slug),
  type: r.type,
  description: r.description,
  severity: r.severity,
  status: r.status,
  location: r.lat != null && r.lng != null ? { lat: r.lat, lng: r.lng } : null,
  contact: { name: r.reporter_name, email: r.reporter_email },
  photos: r.photos,
  createdAt: r.created_at,
});

// GET /api/team/reports
router.get('/reports', async (_req, res, next) => {
  try {
    const [rows, total] = await Promise.all([store.listReportsForTeam(), store.countReports()]);
    res.json({ data: { list: rows.map(mapReport), total } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/team/reports/:id
router.patch('/reports/:id', async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(['new', 'ack', 'resolved']) }).strict().parse(req.body);
    const row = await store.setReportStatus(String(req.params.id), status);
    if (!row) throw new HttpError(404, 'This report is no longer there');
    res.json({ data: mapReport(row) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/team/reports/:id — for spam; it also leaves the Community page
router.delete('/reports/:id', async (req, res, next) => {
  try {
    if (!(await store.deleteReport(String(req.params.id)))) throw new HttpError(404, 'This report is no longer there');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// --- Alerts -----------------------------------------------------------------------

/**
 * Whether we may send messages to this address. Browsers use the push service
 * of their maker, and there are more of those than we could list, so any public
 * web address will do; never one inside a network. Only the team gets this far.
 */
function isPushAddress(address) {
  try {
    const { protocol, hostname, port, username } = new URL(address);
    return (
      protocol === 'https:' && !port && !username &&
      /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(hostname) && // a name, so no IP address
      !/\.(?:local|localhost|internal|lan|home|corp|test|invalid|arpa)$/.test(hostname)
    );
  } catch {
    return false;
  }
}

const key = z.string().max(200).regex(/^[\w-]+=*$/);
const deviceSchema = z.object({
  endpoint: z.string().max(1000).refine(isPushAddress, 'Not a public web address'),
  keys: z.object({ p256dh: key, auth: key }),
  lang: z.enum(['en', 'id']).default('en'),
  /** Send a first message, so the person sees that it works. */
  test: z.boolean().default(false),
});

// GET /api/team/alerts — the public key a browser needs to turn alerts on, and how many have
router.get('/alerts', async (_req, res, next) => {
  try {
    const [publicKey, devices] = await Promise.all([alerts.publicKey(), store.listDevices()]);
    res.json({ data: { publicKey, devices: devices.length } });
  } catch (err) {
    next(err);
  }
});

// POST /api/team/alerts — turn alerts on for one device
router.post('/alerts', async (req, res, next) => {
  try {
    const read = deviceSchema.safeParse(req.body);
    if (!read.success) {
      // Nobody sees this happen on their phone, so it must be findable here.
      let host = 'no address';
      try {
        host = new URL(req.body.endpoint).hostname;
      } catch {
        /* keep the words above */
      }
      console.warn(`[alerts] device refused: ${host}: ${read.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
      throw read.error;
    }
    const body = read.data;
    const device = { endpoint: body.endpoint, ...body.keys, lang: body.lang };
    await store.saveDevice(device);
    const test = body.test ? await alerts.toDevice(device, 'test') : null;
    // What is true now, read back: the page says "on" only on this answer.
    const devices = await store.listDevices();
    res.json({ data: { on: devices.some((d) => d.endpoint === device.endpoint), test, devices: devices.length } });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/team/alerts — turn them off
router.delete('/alerts', async (req, res, next) => {
  try {
    await store.removeDevice(z.object({ endpoint: z.string().max(1000) }).parse(req.body).endpoint);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.isPushAddress = isPushAddress;
