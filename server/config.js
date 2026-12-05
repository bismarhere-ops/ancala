'use strict';

require('dotenv').config();

const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  publicUrl: process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`,

  db: {
    path: path.resolve(ROOT, process.env.DB_PATH || './data/forest-guardian.db'),
  },

  // Reports and volunteer sign-ups. With NETLIFY_DATABASE_URL / DATABASE_URL
  // set they go to Neon; otherwise to an embedded Postgres in this folder
  // (in memory under tests).
  submissions: {
    dir:
      process.env.SUBMISSIONS_DIR ||
      (process.env.NODE_ENV === 'test' ? null : path.resolve(ROOT, './data/submissions')),
  },

  // Live trail advisories (fire, flood, closures). File is the source of truth
  // so entries survive redeploys on ephemeral hosting.
  advisories: {
    path: path.resolve(ROOT, process.env.ADVISORIES_PATH || './server/data/advisories.json'),
  },

  // Mountain "story" content (highlights, stats, packing, gallery). Static,
  // hand-curated or sourced research; read once at startup.
  stories: {
    path: path.resolve(ROOT, process.env.STORIES_PATH || './server/data/mountain-stories.json'),
  },

  uploads: {
    dir: path.resolve(ROOT, process.env.UPLOAD_DIR || './server/uploads'),
    maxMb: parseInt(process.env.MAX_UPLOAD_MB, 10) || 8,
  },

  cors: {
    origin: (process.env.CORS_ORIGIN || '*')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60_000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 120,
  },

  weather: {
    // Real forecasts by default. "mock" is for tests and offline development only.
    provider: process.env.WEATHER_PROVIDER || 'open-meteo',
    apiKey: process.env.WEATHER_API_KEY || '',
  },

  paths: {
    root: ROOT,
    publicDir: ROOT, // The PWA frontend is served from the project root.
  },
};

module.exports = config;
