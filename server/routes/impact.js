'use strict';

const express = require('express');
const { db } = require('../db');
const { createMetricsReader } = require('../lib/metrics');
const store = require('../lib/submissions');

const router = express.Router();

const readMetrics = createMetricsReader(db, store);

// GET /api/impact — public impact dashboard.
//
// Everything is computed at read time, so measured figures can never drift
// from the database and the endpoint stays read-only.
router.get('/', async (_req, res, next) => {
  try {
    res.json({
      data: {
        updatedAt: new Date().toISOString(),
        metrics: await readMetrics(),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
