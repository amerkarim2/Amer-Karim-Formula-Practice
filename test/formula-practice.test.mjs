import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const F = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the formulas on the shelf", () => {
  assert.equal(F.FORMULAS.length, 9);
  assert.equal(F.find("ohm").text, "V = I R");
  assert.deepEqual(F.find("heat").vars, ["Q", "m", "c", "ΔT"]);
  assert.throws(() => F.find("einstein"), /مش في الجدول/);
});

test("a question, worked out from the others", () => {
  const q = F.question("ohm", "I", { V: 12, R: 4 });
  assert.equal(q.target, "I");
  assert.equal(q.answer, 3);
  assert.equal(q.unit, "A");
  assert.deepEqual(q.given, { V: 12, R: 4 });
  assert.equal(F.question("newton", "m", { F: 20, a: 4 }).answer, 5);
  assert.equal(F.question("wave", "λ", { v: 340, f: 170 }).answer, 2);
  assert.equal(F.question("heat", "ΔT", { Q: 8400, m: 2, c: 4200 }).answer, 1);
  assert.throws(() => F.question("ohm", "I", { V: 12 }), /ناقص قيمة R/);
  assert.throws(() => F.question("ohm", "X", { V: 12, R: 4 }), /مش في القانون/);
});

test("marking an answer", () => {
  const exact = F.mark(3, 3);
  assert.equal(exact.correct, true);
  assert.equal(exact.percentOff, 0);
  const rounded = F.mark(3, 3.02);
  assert.equal(rounded.correct, true, "two thirds of a per cent off is fine");
  const wrong = F.mark(3, 5);
  assert.equal(wrong.correct, false);
  close(wrong.difference, 2, 1e-9, "the difference is reported");
  close(wrong.percentOff, 66.666667, 1e-6, "and the percentage");
  const loose = F.mark(3, 3.2, 10);
  assert.equal(loose.correct, true, "a wider tolerance accepts it");
  const zero = F.mark(0, 0);
  assert.equal(zero.correct, true);
  assert.equal(F.mark(0, 1).correct, false);
  assert.throws(() => F.mark(3, 3, -1), /سالبة/);
});

test("the rearranged formula, written out", () => {
  assert.equal(F.rearranged("ohm", "V"), "V = I R");
  assert.equal(F.rearranged("ohm", "I"), "I = V / R", "the rearranged form, not a guess");
  assert.equal(F.rearranged("ohm", "R"), "R = V / I");
  assert.equal(F.rearranged("motion", "a"), "a = (v - u) / t");
  assert.equal(F.rearranged("heat", "ΔT"), "ΔT = Q / (m c)");
  assert.throws(() => F.rearranged("ohm", "Q"), /مش في القانون/);
});

test("the random drill is repeatable from a seed", () => {
  const a = F.randomQuestion(42);
  const b = F.randomQuestion(42);
  assert.deepEqual(a, b, "the same seed gives the same question");
  const other = F.randomQuestion(43);
  assert.notDeepEqual(a, other, "a different seed moves on");
  const five = F.drill(7, 5);
  assert.equal(five.length, 5);
  assert.deepEqual(F.drill(7, 5), five, "a drill from the same seed is the same drill");
  assert.throws(() => F.drill(7, 0), /من 1 لـ 50/);
  assert.throws(() => F.drill(7, 51), /من 1 لـ 50/);
});

test("every random question it can ask has a right answer that marks as right", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const q = F.randomQuestion(seed);
    const check = F.mark(q.answer, q.answer);
    assert.equal(check.correct, true, `seed ${seed}: ${q.formula} for ${q.target}`);
    assert.ok(isFinite(q.answer), `seed ${seed} gave a finite answer`);
  }
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.FormulaPractice, "object");
  assert.equal(context.FormulaPractice.question("ohm", "I", { V: 12, R: 4 }).answer, 3);
});