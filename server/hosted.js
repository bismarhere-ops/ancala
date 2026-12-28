'use strict';

/**
 * Settings every serverless host needs. Must run before the other server
 * modules are required: config.js reads these once at load time.
 *
 * Only /tmp can be written. Mountain data lives in a SQLite file there that
 * rebuilds itself from server/data/ on each cold start.
 */
const defaults = {
  DB_PATH: '/tmp/forest-guardian.db',
  UPLOAD_DIR: '/tmp/uploads',
  SUBMISSIONS_DIR: '/tmp/submissions',
  NODE_ENV: 'production',
  // Closure notices are re-read from the public repository, so they change
  // without a deploy (lib/live-advisories.js). HEAD is the default branch.
  ADVISORIES_FEED_URL: 'https://raw.githubusercontent.com/bismarhere-ops/ancala/HEAD/server/data/advisories.json',
};
for (const [name, value] of Object.entries(defaults)) process.env[name] = process.env[name] || value;
