'use strict';

/**
 * Keeps closure notices current on the hosted site without a deploy.
 *
 *   advisories.json in the repository  ->  Neon (advisory_feed)  ->  the site
 *
 * The daily volcano job, the review agent and people all change one file in the
 * public repository. The API re-reads that file every few minutes and keeps the
 * last good copy in Neon, for when GitHub does not answer. Neon is written only
 * when an instance first sees a version and read only when GitHub fails, so the
 * database can sleep (the free plan counts the hours it is awake).
 *
 * Rules, because this decides whether people hike into danger:
 * - A file that is broken, or suddenly has far fewer notices, is refused whole.
 * - Neon's copy is used only if it was read AFTER this code was built.
 *   Otherwise the notices that shipped with the code are newer.
 * - A request never waits longer than MAX_WAIT_MS and never fails because of
 *   this: hikers then see the last notices we had, each with its check date.
 *   The site warns about notices not re-checked for 14 days.
 */

const fs = require('fs');
const config = require('../config');
const { parse, readFile, replaceAdvisories } = require('./advisories');

const FRESH_MS = 5 * 60_000; // read the repository again after this long
const RETRY_MS = 60_000; // sooner after a failure
const FETCH_TIMEOUT_MS = 3_000;
const DB_TIMEOUT_MS = 10_000;
const MAX_WAIT_MS = 4_000;
// GitHub serves a file up to 5 minutes old, so a read made just after the
// build could still be the version before it.
const BUILD_MARGIN_MS = 10 * 60_000;
// Fewer than this share of the notices that shipped looks like a damaged file.
const MIN_SHARE = 0.5;

/** When this code was built, or when it started if no build stamped it. */
function builtAt() {
  try {
    const t = Date.parse(JSON.parse(fs.readFileSync(config.advisories.builtAtPath, 'utf-8')).builtAt);
    if (!Number.isNaN(t)) return t;
  } catch {
    /* no stamp */
  }
  return Date.now() - process.uptime() * 1000;
}

async function fetchFeed(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`GET ${url} answered ${res.status}`);
  return res.text();
}

/** Gives up on a call that never answers: a stuck one would block every later check. */
function within(ms, promise) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer in ${ms / 1000} s`)), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/**
 * Everything it touches is passed in, so tests can run it without a network.
 * `apply(notices)` puts a validated list in front of hikers.
 */
function createUpdater({ get, store, apply, shippedCount, builtAtMs, now = Date.now, log = console.warn }) {
  // Until this moment what shipped may be newer than what GitHub still serves.
  const settled = builtAtMs + BUILD_MARGIN_MS;
  let nextCheck = settled + 1;
  let running = null;
  let shown = null; // the text now in front of hikers
  let saved = null; // the text this instance last put in the database
  let state = { from: 'build', readAt: null };

  function check(body) {
    const notices = parse(body);
    if (notices.length < shippedCount * MIN_SHARE) {
      throw new Error(`only ${notices.length} notices, ${shippedCount} shipped with the site`);
    }
    return notices;
  }

  function show(copy, from) {
    if (copy.body !== shown) {
      apply(check(copy.body));
      shown = copy.body;
    }
    state = { from, readAt: new Date(copy.fetchedAt).toISOString() };
  }

  const attempt = async (what, fn) => {
    try {
      return await fn();
    } catch (err) {
      log(`[notices] ${what}: ${err.message}`);
      return undefined;
    }
  };

  async function update() {
    const fetchedAt = now();
    const fresh = await attempt('repository copy refused', async () => {
      const copy = { body: await get(), fetchedAt };
      check(copy.body);
      return copy;
    });
    if (fresh) {
      show(fresh, 'repository');
      // Once per instance and per version: the database can sleep in between.
      if (fresh.body !== saved) {
        await attempt('could not save the copy', async () => {
          await store.save(fresh);
          saved = fresh.body;
        });
      }
      return true;
    }

    const copy = await attempt('could not read the saved copy', () => store.get());
    // Never use a copy older than this build, or than what is already showing.
    if (copy && copy.fetchedAt > settled && copy.fetchedAt >= (Date.parse(state.readAt) || 0)) {
      await attempt('saved copy refused', () => show(copy, 'neon'));
    }
    return false;
  }

  /** Starts a check if one is due. Never rejects. */
  function refresh() {
    if (running) return running;
    if (now() < nextCheck) return Promise.resolve();
    running = attempt('update failed', update).then((ok) => {
      nextCheck = now() + (ok ? FRESH_MS : RETRY_MS);
      running = null;
    });
    return running;
  }

  return { refresh, state: () => state };
}

let live = null;

function start() {
  const { db } = require('../db');
  const submissions = require('./submissions');
  const { useNotices } = require('./translate');
  return createUpdater({
    get: () => fetchFeed(config.advisories.feedUrl),
    store: {
      get: () => within(DB_TIMEOUT_MS, submissions.getAdvisoryFeed()),
      save: (copy) => within(DB_TIMEOUT_MS, submissions.saveAdvisoryFeed(copy)),
    },
    apply(notices) {
      const { skipped } = replaceAdvisories(db, notices);
      if (skipped.length) console.warn(`[notices] unknown trail, skipped: ${skipped.join(', ')}`);
      useNotices(notices);
    },
    shippedCount: readFile(config.advisories.path).length,
    builtAtMs: builtAt(),
  });
}

/** Express middleware: brings the notices up to date before answering. */
async function keepCurrent(_req, _res, next) {
  if (config.advisories.feedUrl) {
    let timer;
    try {
      live ??= start();
      await Promise.race([live.refresh(), new Promise((r) => (timer = setTimeout(r, MAX_WAIT_MS)))]);
    } catch (err) {
      console.warn(`[notices] ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
  }
  next();
}

/** For /api/health: where the notices now showing came from, and when. */
const state = () => live?.state() ?? { from: 'build', readAt: null };

module.exports = { keepCurrent, state, createUpdater, within, FRESH_MS, RETRY_MS, BUILD_MARGIN_MS };
