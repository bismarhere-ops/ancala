// Season logic is safety advice, so it is checked against the real wording in
// server/data/mountains.csv. Run with: npm test (from web/)
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("./conditions.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { conditionsFor, conditionItems, seasonMonths } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);

/** Just enough of a trail for the season rules. */
const trail = (bestTimeMonths) => ({
  elevationM: 2000,
  hazards: [],
  tags: [],
  profile: { experience: { bestTimeMonths }, route: { trailType: [] }, assessment: { criticalPoints: null, keyHazards: [] } },
});
const at = (text, month) => conditionsFor(trail(text), new Date(2026, month - 1, 15));
const months = (set) => [...set].map((m) => m + 1).sort((a, b) => a - b);

const RINJANI = "April-November (closed Dec-March for monsoon/safety)";
const KERINCI = "June-September (driest; avoid Dec-Feb monsoon)";
const SALAK = "May-July or September (the park closes Dec-Mar and in August; check before going)";
const PANDERMAN = "Year-round (avoid heavy rain Dec-Feb)";

test("months after 'closed' or 'avoid' are never read as good months", () => {
  assert.deepStrictEqual(months(seasonMonths(RINJANI).best), [4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepStrictEqual(months(seasonMonths(RINJANI).avoid), [1, 2, 3, 12]);
  assert.deepStrictEqual(months(seasonMonths(SALAK).best), [5, 6, 7, 9]);
  assert.deepStrictEqual(months(seasonMonths(SALAK).avoid), [1, 2, 3, 8, 12]);
});

test("December: mountains that say avoid or closed get the strong warning", () => {
  for (const text of [RINJANI, KERINCI, SALAK, PANDERMAN]) {
    const c = at(text, 12);
    assert.ok(c.offSeason && c.avoidNow, text);
    assert.ok(conditionItems(c).some((i) => i.id === "ctx-offseason"), text);
  }
});

test("the same mountains are clear in their good months", () => {
  for (const [text, month] of [[RINJANI, 7], [KERINCI, 7], [SALAK, 6], [SALAK, 9], [PANDERMAN, 7]]) {
    assert.strictEqual(at(text, month).offSeason, false, `${text} in month ${month}`);
  }
  assert.ok(at(SALAK, 8).avoidNow, "Salak closes in August too");
});

test("plain ranges, year-round and dry-season-only wording", () => {
  assert.ok(at("May-October", 12).offSeason && !at("May-October", 12).avoidNow);
  assert.strictEqual(at("Year-round (best May-October)", 12).offSeason, false);
  assert.strictEqual(at("April-October (closed during heightened activity)", 6).offSeason, false);
  assert.ok(at("May-September (dry season only \u2014 ridge too dangerous in rain)", 12).avoidNow);
  assert.ok(at("May-September (avoid monsoon \u2014 extreme wind on rim)", 1).avoidNow);
});

test("every mountain in the dataset: named closed or avoided months are off-season", () => {
  const csv = readFileSync(new URL("../../server/data/mountains.csv", import.meta.url), "utf8");
  const naming = csv.match(/(?:avoid|clos(?:es|ed))[^;,.()\n"]*\b(?:Jan|Feb|Mar|Dec|Aug)\w*/g) ?? [];
  assert.ok(naming.length >= 4, "expected the known avoid/closed wording in mountains.csv");
  for (const clause of naming) {
    const { best, avoid } = seasonMonths(`May-October (${clause})`);
    assert.ok(avoid.size > 0, clause);
    for (const m of avoid) assert.ok(!best.has(m), clause);
  }
});
