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

/** Runs the Express API inside this site (pages/api/[...path].vercel.js). */
const apiInside = {
  pageExtensions: ['tsx', 'ts', 'vercel.js'],
  experimental: {
    // The API lives outside web/, so files are collected from the whole repo.
    outputFileTracingRoot: ROOT,
    outputFileTracingIncludes: {
      '/api/**': ['../server/data/**', '../node_modules/better-sqlite3/build/Release/better_sqlite3.node'],
    },
    outputFileTracingExcludes: {
      // The embedded Postgres is for development; hosted sites use Neon.
      '/api/**': ['../node_modules/@electric-sql/**', '../data/**', '../server/uploads/**'],
    },
  },
  webpack(config, { isServer }) {
    if (isServer) {
      // Loaded as it is, not bundled: it finds its data files by folder.
      // The path is from .next/server/pages/api/ to server/vercel.js.
      config.externals.push({ 'fg-api': 'commonjs ../../../../../server/vercel.js' });
    }
    return config;
  },
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The host's variables exist during the build but not necessarily in the
  // runtime function that regenerates pages. Bake the site URL in so server
  // components can still reach the API after deploy.
  env: HOSTED_SITE ? { HOSTED_SITE_URL: HOSTED_SITE } : {},
  pageExtensions: ['tsx', 'ts'],
  reactStrictMode: true,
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
  ...(ON_VERCEL && apiInside),
};

export default nextConfig;
