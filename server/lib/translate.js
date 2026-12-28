'use strict';

/**
 * Indonesian versions of the API's text (?lang=id).
 *
 * Every translation is looked up by the exact English sentence it was written
 * for. If somebody edits the English, the old Indonesian no longer matches and
 * the English is shown until it is translated again. That is on purpose: a
 * hiker may see a sentence in the wrong language, but never an Indonesian
 * sentence that says something the current record does not.
 *
 * - translations.id.json: the permanent record (mountains.csv and stories).
 * - advisories.json: each notice carries its own headlineId and detailId.
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');

const FILE = path.join(__dirname, '..', 'data', 'translations.id.json');

/** Codes, addresses and credits: never translated, whatever they say. */
const KEEP = new Set([
  'id', 'slug', 'region', 'origin', 'type', 'severity', 'status', 'difficulty', 'risk', 'accessStatus', 'advisoryLevel',
  'dataReliability', 'dataReliabilityTier', 'src', 'source', 'sourceUrl', 'url', 'credit', 'coverImage', 'coverCredit',
  'sources', 'createdAt', 'updatedAt', 'checkedAt', 'effectiveFrom', 'effectiveUntil', 'sourceLastUpdated', 'updated',
  'schema', 'generatedAt', 'rescue',
]);

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

function loadDictionary(file = FILE, advisoriesFile = config.advisories.path, notices = readJson(advisoriesFile, [])) {
  const dict = new Map(Object.entries(readJson(file, {})));
  for (const a of notices) {
    if (a.headline && a.headlineId) dict.set(a.headline, a.headlineId);
    if (a.detail && a.detailId) dict.set(a.detail, a.detailId);
  }
  return dict;
}

let dictionary = null;
const dict = () => (dictionary ??= loadDictionary());

/** Takes the Indonesian of a newer set of notices (live-advisories.js). */
function useNotices(notices) {
  dictionary = loadDictionary(FILE, null, notices);
}

/** Sentences the API builds around a value from the record. */
const BUILT = [
  [/^Water: (.*)$/s, (t, v) => `Air: ${t(v)}`],
  [/^ACTIVE (\w+) ADVISORY — (.*)\. Do not attempt\.$/s, (t, _type, headline) => `PERINGATAN AKTIF: ${t(headline)}. Jangan mendaki.`],
];

function translate(text, d = dict()) {
  const hit = d.get(text);
  if (hit) return hit;
  for (const [pattern, build] of BUILT) {
    const m = text.match(pattern);
    if (m) return build((s) => translate(s, d), ...m.slice(1));
  }
  return text;
}

/**
 * The English the site's season and terrain rules read (web/lib/conditions.ts).
 * It travels with a translated trail so the warnings are worked out from the
 * same words in both languages.
 */
function englishRecord(t) {
  return {
    bestTimeMonths: t.bestMonths ?? null,
    trailType: t.profile?.route?.trailType ?? [],
    criticalPoints: t.profile?.assessment?.criticalPoints ?? null,
    hazards: t.hazards ?? [],
    keyHazards: t.profile?.assessment?.keyHazards ?? [],
    tags: t.tags ?? [],
  };
}

function localize(value, d = dict()) {
  if (typeof value === 'string') return translate(value, d);
  if (Array.isArray(value)) return value.map((v) => localize(v, d));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, v] of Object.entries(value)) out[key] = KEEP.has(key) ? v : localize(v, d);
  if (typeof value.slug === 'string' && Array.isArray(value.hazards)) out.en = englishRecord(value);
  return out;
}

/** Express middleware: answers in Indonesian when asked with ?lang=id. */
function inLanguage(req, res, next) {
  if (req.query.lang === 'id') {
    const json = res.json.bind(res);
    res.json = (body) => json(res.statusCode < 400 ? localize(body) : body);
  }
  next();
}

module.exports = { inLanguage, localize, translate, loadDictionary, useNotices, KEEP, FILE };
