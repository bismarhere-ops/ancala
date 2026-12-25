// Every sentence the site says must have an Indonesian version.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(web, "lib/i18n/id");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
const dicts = Object.fromEntries(files.map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))]));
const ID = Object.assign({}, ...Object.values(dicts));

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return e.name === "node_modules" || e.name === ".next" ? [] : walk(p);
    return /\.tsx?$/.test(e.name) ? [p] : [];
  });

test("every t(\"...\") in the code has an Indonesian version", () => {
  const missing = [];
  for (const file of ["app", "components", "lib"].flatMap((d) => walk(path.join(web, d)))) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(/(?<![\w.])t\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g)) {
      const text = m[1][0] === '"' ? JSON.parse(m[1]) : m[1].slice(1, -1).replace(/\\'/g, "'");
      if (!(text in ID)) missing.push(`${path.relative(web, file)}: ${text}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("placeholders like {n} survive translation", () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  assert.deepEqual(Object.entries(ID).filter(([en, id]) => holes(en) !== holes(id)).map(([en]) => en), []);
});

test("one English sentence has one Indonesian version across all files", () => {
  const seen = new Map();
  const clash = [];
  for (const [file, d] of Object.entries(dicts))
    for (const [en, id] of Object.entries(d)) {
      assert.equal(typeof id, "string", `${file}: ${en}`);
      if (seen.has(en) && seen.get(en) !== id) clash.push(`${file}: ${en}`);
      seen.set(en, id);
    }
  assert.deepEqual(clash, []);
});
