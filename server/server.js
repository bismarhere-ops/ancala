'use strict';

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const { isServableUpload, setUploadHeaders } = require('./middleware/upload');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const config = require('./config');
require('./db'); // ensures schema + seed on boot

const { notFound, errorHandler } = require('./middleware/error');
const { inLanguage } = require('./lib/translate');
const liveAdvisories = require('./lib/live-advisories');

const trailsRouter     = require('./routes/trails');
const weatherRouter    = require('./routes/weather');
const reportsRouter    = require('./routes/reports');
const volunteersRouter = require('./routes/volunteers');
const impactRouter     = require('./routes/impact');
const advisoriesRouter = require('./routes/advisories');
const requestsRouter   = require('./routes/requests');
const teamRouter       = require('./routes/team');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// --- Security & parsing ---------------------------------------------------
app.use(helmet({
  contentSecurityPolicy: false, // PWA inline scripts/styles — tighten per deployment
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const corsOrigin = config.cors.origin.includes('*') ? true : config.cors.origin;
app.use(cors({ origin: corsOrigin, credentials: false }));

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many requests — slow down.' },
});
app.use('/api/', limiter);

// --- Health / meta --------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'forest-guardian-api',
    env: config.env,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    notices: liveAdvisories.state(),
  });
});

// --- API routes -----------------------------------------------------------
app.use(['/api/trails', '/api/advisories'], liveAdvisories.keepCurrent, inLanguage);
app.use('/api/trails',     trailsRouter);
app.use('/api/weather',    weatherRouter);
app.use('/api/reports',    reportsRouter);
app.use('/api/volunteers', volunteersRouter);
app.use('/api/impact',     impactRouter);
app.use('/api/advisories', advisoriesRouter);
app.use('/api/requests',   requestsRouter);
app.use('/api/team',       teamRouter);

// --- Uploaded photos (public) --------------------------------------------
// Only image files the API itself named are served, as inert images.
app.use('/uploads', (req, res, next) => {
  if (!isServableUpload(req.path)) return res.status(404).json({ error: 'not_found' });
  next();
}, express.static(config.uploads.dir, {
  fallthrough: true,
  immutable: true,
  maxAge: '30d',
  setHeaders: setUploadHeaders,
}));

// --- Root --------------------------------------------------------------
// The Next.js frontend in /web is the canonical site; this API only exposes
// a friendly pointer at the root.
app.get('/', (_req, res) => {
  res.json({
    service: 'forest-guardian-api',
    docs: '/api/health',
    frontend: 'Run the Next.js app in /web (npm --prefix web run dev)',
  });
});

// --- Errors ---------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

// --- Boot -----------------------------------------------------------------
if (require.main === module) {
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Forest Guardian API listening on ${config.publicUrl} [${config.env}]`);
  });
}

module.exports = app;
