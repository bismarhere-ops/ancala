/**
 * /api/* on Vercel: the Express API from ../server, inside the Next.js site.
 * Other hosts run the API their own way, so next.config.mjs only counts
 * ".vercel.js" files as pages when it builds on Vercel.
 */
import handler from "fg-api"; // ../server/vercel.js, see next.config.mjs

export const config = {
  maxDuration: 30,
  // Express reads the body itself (photo uploads) and ends the response.
  api: { bodyParser: false, externalResolver: true },
};

export default handler;
