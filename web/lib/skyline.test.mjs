// The home page's search has to understand mountains the way hikers type them.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const dir = path.dirname(fileURLToPath(import.meta.url));

/** Compiles a lib file and the lib files it uses, without a bundler. */
function load(file) {
  const src = ts.transpileModule(fs.readFileSync(path.join(dir, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("module", "exports", "require", src)(mod, mod.exports, (id) => load(`${id.replace("./", "")}.ts`));
  return mod.exports;
}
const { findPeak, toPeaks, closures } = load("skyline.ts");

const peaks = [
  ["merapi", "Merapi"], ["merbabu", "Merbabu"], ["gede", "Gede"], ["pangrango", "Pangrango"], ["arjuno", "Arjuno"],
  ["welirang", "Welirang"], ["bromo", "Bromo"], ["rinjani", "Rinjani"], ["semeru", "Semeru (Mahameru)"], ["ijen", "Ijen (Kawah Ijen)"],
].map(([slug, name]) => ({ slug, name }));

test("finds a mountain however people write it", () => {
  const cases = {
    rinj: "rinjani", "Gunung Rinjani": "rinjani", "gunung  merapi": "merapi", "Gn. Gede": "gede", "Gede Pangrango": "gede",
    "Arjuno-Welirang": "arjuno", "Bromo Tengger": "bromo", "Mount Bromo": "bromo", "Mt. Merbabu": "merbabu", mahameru: "semeru", "kawah ijen": "ijen",
  };
  for (const [typed, slug] of Object.entries(cases)) assert.equal(findPeak(peaks, typed)?.slug, slug, typed);
});

test("does not guess when the mountain is not covered", () => {
  for (const typed of ["everest", "Marapi", "Gunung", "xyz", ""]) assert.equal(findPeak(peaks, typed), undefined, typed);
});

const trail = (over) => ({
  slug: "x", name: "X", region: "East Java", elevationM: 3000, plannable: true, accessStatus: "open", advisoryLevel: null,
  advisories: [], hazards: [], tags: [], bestMonths: null, profile: null, summitCoordinates: { lat: 0, lng: 112 }, coordinates: null, ...over,
});
const t = (s) => s;

test("a closed mountain says why, and closures are newest first", () => {
  const shut = (slug, effectiveFrom, headline) =>
    trail({ slug, name: slug, plannable: false, advisoryLevel: "danger", advisories: [{ severity: "danger", headline, effectiveFrom }] });
  const list = toPeaks([shut("a", "2026-09-07", "Fire"), shut("b", "2026-12-15", "Weather"), shut("c", "2026-12-15", "Weather"), trail({ slug: "d" })], t, new Date("2026-12-25"));
  assert.deepEqual(closures(list).map((n) => [n.why, n.peaks.map((p) => p.slug).join()]), [["Weather", "b,c"], ["Fire", "a"]]);
});

test("season warnings read the English even when the trail is translated", () => {
  const id = trail({
    bestMonths: "April–November (tutup Des–Maret)",
    en: { bestTimeMonths: "April-November (closed Dec-March for monsoon/safety)", trailType: [], criticalPoints: null, hazards: [], keyHazards: [], tags: [] },
  });
  const [p] = toPeaks([id], t, new Date("2026-12-25"));
  assert.equal(p.season, "avoid");
  assert.equal(p.best, "April–November (tutup Des–Maret)");
});
