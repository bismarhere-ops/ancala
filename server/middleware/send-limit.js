'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

/**
 * At most `max` messages an hour from one connection. Each one is stored and
 * alerts the team, so a flood must not be possible; a group signing up over one
 * basecamp's Wi-Fi must be.
 */
module.exports = function sendLimit(max) {
  return rateLimit({
    windowMs: 60 * 60_000,
    max: config.env === 'test' ? 10_000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'rate_limited', message: 'Too many messages from this connection. Try again in an hour.' },
  });
};
