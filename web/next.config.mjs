import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(WEB, '..');
const ON_VERCEL = Boolean(process.env.VERCEL);

// On Netlify and Vercel the API is part of the same site. This is that site's
// public address; elsewhere it is unset and API_BASE_URL says where the API is.
// On Vercel it is the production address even in previews, because a preview's
// own address asks visitors (and the site's own server) to sign in.
const HOSTED_SITE =
  (process.env.NETLIFY && process.env.URL) ||
  (ON_VERCEL && process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  '';

// A hosting platform may inject just the API hostname (e.g. Render's
// fromService `host` property), so default the scheme to https when absent.
const RAW_API_BASE = process.env.API_BASE_URL || HOSTED_SITE || 'http://localhost:3000';
const API_BASE = /^https?:\/\//.test(RAW_API_BASE) ? RAW_API_BASE : `https://${RAW_API_BASE}`;

/** Everything in a folder of the repo, except the names given. */
const all = (dir, ...except) =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .filter((f) => !f.name.startsWith('.') && !except.includes(f.name))
    .map((f) => `../${dir}/${f.name}${f.isDirectory() ? '/**' : ''}`);

/**
 * Runs the Express API inside this site (pages/api/[...path].vercel.js).
 *
 * The API is loaded by path, not bundled, so its files are listed here whole:
 * nothing is guessed, and nothing is left out. A pattern that matches nothing
 * is not an error to Next.js, so scripts/build-with-api.mjs starts the packed
 * API once and stops the deploy if it cannot run.
 */
const apiInside = () => ({
  pageExtensions: ['tsx', 'ts', 'vercel.js'],
  outputFileTracingIncludes: {
    '/api/**': [
      ...all('server', 'uploads'),
      // The embedded Postgres is for development; hosted sites use Neon.
      ...all('node_modules', '@electric-sql', 'better-sqlite3'),
      // Without its 10 MB of C source.
      ...['package.json', 'lib/**', 'build/Release/better_sqlite3.node'].map((f) => `../node_modules/better-sqlite3/${f}`),
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The host's variables exist during the build but not necessarily in the
  // runtime function that regenerates pages. Bake the site URL in so server
  // components can still reach the API after deploy.
  env: HOSTED_SITE ? { HOSTED_SITE_URL: HOSTED_SITE } : {},
  pageExtensions: ['tsx', 'ts'],
  reactStrictMode: true,
  // The API lives next to web/, so the repo is the project's top folder.
  outputFileTracingRoot: ROOT,
  turbopack: { root: ROOT },
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      // Verified, credited card photos (lib/cover-photos.ts).
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
    ],
  },
  async rewrites() {
    // On Netlify, netlify.toml routes /api/* and /uploads/* to the API
    // function. A rewrite here would point back at the site itself and could
    // loop if Next's handler ever answered first, so add none.
    if (process.env.NETLIFY) return [];
    // On Vercel /api/* is a page of this site; only photos need sending there.
    if (ON_VERCEL) return [{ source: '/uploads/:path*', destination: '/api/uploads/:path*' }];
    // Proxy /api/* and /uploads/* to the Express backend during dev and prod.
    return [
      { source: '/api/:path*', destination: `${API_BASE}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API_BASE}/uploads/:path*` },
    ];
  },
  ...(ON_VERCEL && apiInside()),
};

export default nextConfig;
