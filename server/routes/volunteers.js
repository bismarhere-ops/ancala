'use strict';

const express = require('express');
const { z } = require('zod');
const { nanoid } = require('nanoid');
const store = require('../lib/submissions');
const alerts = require('../lib/alerts');
const sendLimit = require('../middleware/send-limit');
const { HttpError } = require('../middleware/error');

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional(),
  region: z.string().trim().max(80).optional(),
  interests: z
    .array(z.enum(['planting', 'cleanup', 'bootcamp', 'mentor']))
    .optional()
    .default([]),
});

// POST /api/volunteers — register as a guardian
router.post('/', sendLimit(60), async (req, res, next) => {
  try {
    // Accept JSON body, or urlencoded multi-value `interests`.
    const payload = {
      ...req.body,
      interests: Array.isArray(req.body.interests)
        ? req.body.interests
        : req.body.interests
          ? [req.body.interests]
          : [],
    };
    const data = registerSchema.parse(payload);

    const id = `vol_${nanoid(10)}`;
    const added = await store.addVolunteer({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      region: data.region || null,
      interests: data.interests,
    });
    if (!added) throw new HttpError(409, 'This email is already registered as a guardian.');
    await alerts.tell('volunteer', async () => ({ waiting: await store.countVolunteers(['pending']) }));

    res.status(201).json({
      data: {
        id,
        status: 'pending',
        message: 'Welcome, Guardian. Our team will reach out within 48 hours.',
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/volunteers/stats — aggregate counts for the landing page
router.get('/stats', async (_req, res, next) => {
  try {
    const total = await store.countVolunteers(['pending', 'confirmed', 'active', 'paused']);
    const active = await store.countVolunteers(['active', 'confirmed']);
    res.json({ data: { total, active } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
