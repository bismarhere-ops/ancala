/**
 * /api/* on Vercel: the Express API from ../server, inside the Next.js site.
 * Other hosts run the API their own way, so next.config.mjs only counts
 * ".vercel.js" files as pages when it builds on Vercel.
 */
import { createRequire } from "node:module";

export const config = {
  maxDuration: 30,
  // Express reads the body itself (photo uploads) and ends the response.
  api: { bodyParser: false, externalResolver: true },
};

// Loaded as it is, not bundled: it finds its data files by folder.
// next.config.mjs lists the files to pack.
const load = createRequire(import.meta.url);
export default load(/* turbopackIgnore: true */ "../../../server/vercel.js");
