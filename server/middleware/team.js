'use strict';

/**
 * Lets only the team in, with one shared password (TEAM_PASSWORD) sent as
 * "Authorization: Bearer <password, URL-encoded>". No cookies, so another website cannot
 * act for somebody who is signed in here.
 */

const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { HttpError } = require('./error');

const MIN_LENGTH = 12;

const digest = (s) => crypto.createHash('sha256').update(s).digest();

/** Compares without revealing, through timing, how much of a guess was right. */
const same = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

// Counts wrong passwords only. Each server instance counts for itself, so this
// slows guessing down; the length rule is what makes guessing hopeless.
const guessLimit = rateLimit({
  windowMs: 15 * 60_000,
  max: 10,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode !== 401,
  standardHeaders: false,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many wrong passwords. Try again in 15 minutes.' },
});

function passwordIn(req) {
  try {
    return decodeURIComponent(/^Bearer (.+)$/.exec(req.get('authorization') || '')[1]);
  } catch {
    return null; // no such header, or not an encoded text
  }
}

function requireTeam(req, res, next) {
  // Visitors' names and emails: never kept by a browser, proxy or our own CDN.
  res.set('Cache-Control', 'no-store');
  const { password } = config.team;
  if (password.length < MIN_LENGTH) return next(new HttpError(503, 'The team page is not set up yet'));
  const given = passwordIn(req);
  if (!given || !same(given, password)) return next(new HttpError(401, 'Wrong password'));
  next();
}

module.exports = { teamOnly: [guessLimit, requireTeam], MIN_LENGTH };
