import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const { outputText } = ts.transpileModule(readFileSync(new URL("./phone.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { whatsappNumber } = await import(`data:text/javascript,${encodeURIComponent(outputText)}`);

test("every way of writing an Indonesian mobile number gives the same WhatsApp number", () => {
  for (const s of ["0812-3456-7890", "81234567890", "+62 812-3456-7890", "+62 0812-3456-7890", "+62 (0)812 3456 7890", "0062 812 3456 7890", "62 812 3456 7890"])
    assert.equal(whatsappNumber(s), "6281234567890", s);
});

test("foreign numbers stay as typed, and nonsense gives nothing", () => {
  assert.equal(whatsappNumber("+81 80 1234 5678"), "818012345678");
  assert.equal(whatsappNumber("+44 7911 123456"), "447911123456");
  for (const s of ["", "-", "0812", "call me"]) assert.equal(whatsappNumber(s), null, s);
});
