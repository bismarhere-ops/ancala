'use strict';

/**
 * The Express API on Vercel, mounted by web/pages/api/[...path].vercel.js.
 *
 * Next.js puts its own query, body, status(), json()... on each request and
 * response. They would hide Express's versions, so they are removed: the API
 * then behaves exactly as it does everywhere else.
 */
require('./hosted');
const app = require('./server');

const NEXT_REQ = ['query', 'cookies', 'body', 'preview', 'previewData', 'draftMode', 'env'];
const NEXT_RES = ['status', 'send', 'json', 'redirect', 'setDraftMode', 'setPreviewData', 'clearPreviewData', 'revalidate'];

module.exports = function handler(req, res) {
  for (const k of NEXT_REQ) delete req[k];
  for (const k of NEXT_RES) delete res[k];
  // next.config.mjs sends /uploads/* here as /api/uploads/*.
  if (req.url.startsWith('/api/uploads/')) req.url = req.url.slice('/api'.length);
  return app(req, res);
};
