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

  // Live trail advisories (fire, flood, closures). The file is the source of
  // truth. feedUrl is where the hosted site re-reads it, so a new closure shows
  // without a deploy; unset (development, tests, builds) means the file only.
  advisories: {
    path: path.resolve(ROOT, process.env.ADVISORIES_PATH || './server/data/advisories.json'),
    feedUrl: process.env.ADVISORIES_FEED_URL || null,
    // Written by web/scripts/build-with-api.mjs: when this copy of the code was built.
    builtAtPath: path.resolve(ROOT, './server/data/built-at.json'),
  },

  // Mountain "story" content (highlights, stats, packing, gallery). Static,
  // hand-curated or sourced research; read once at startup.
  stories: {
    path: path.resolve(ROOT, process.env.STORIES_PATH || './server/data/mountain-stories.json'),
  },

  // Who a push service can turn to about our messages (it must be a web address).
  site:
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (process.env.NETLIFY && process.env.URL) ||
    'https://github.com/bismarhere-ops/ancala',

  // Opens the private team page (/team). Unset, or shorter than 12 characters:
  // the page stays shut.
  team: {
    // Trimmed: a space or line break pasted along would lock everybody out.
    password: (process.env.TEAM_PASSWORD || '').trim(),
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
