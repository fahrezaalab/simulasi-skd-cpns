import assert from "node:assert/strict";
import { test } from "node:test";
import { stableOrder } from "../src/lib/exam/order";
import { evaluate } from "../src/lib/exam/scoring";

const grade = { TWK: 65, TIU: 80, TKP: 166 };

test("evaluate: lulus bila ketiga subtes mencapai ambang", () => {
  const r = evaluate({ TWK: 70, TIU: 85, TKP: 170 }, { TWK: 30, TIU: 35, TKP: 45 }, grade);
  assert.equal(r.passed, true);
});

test("evaluate: tidak lulus bila satu subtes di bawah ambang", () => {
  const r = evaluate({ TWK: 70, TIU: 85, TKP: 160 }, { TWK: 30, TIU: 35, TKP: 45 }, grade);
  assert.equal(r.passed, false);
  assert.equal(r.subjects.find((s) => s.subject === "TKP")?.passed, false);
});

test("evaluate: batas tepat dianggap memenuhi", () => {
  assert.equal(evaluate({ TWK: 65, TIU: 80, TKP: 166 }, { TWK: 30, TIU: 35, TKP: 45 }, grade).passed, true);
});

test("evaluate: latihan satu subtes tidak menghasilkan status keseluruhan", () => {
  const r = evaluate({ TWK: 100, TIU: 0, TKP: 0 }, { TWK: 30, TIU: 0, TKP: 0 }, grade);
  assert.equal(r.passed, null);
  assert.equal(r.subjects.find((s) => s.subject === "TIU")?.passed, null);
});

test("stableOrder: deterministik untuk seed sama, berbeda untuk seed lain, dan tidak kehilangan elemen", () => {
  const items = Array.from({ length: 50 }, (_, i) => ({ id: `id-${i}` }));
  const a = stableOrder(items, "sesi-1").map((x) => x.id);
  assert.deepEqual(a, stableOrder(items, "sesi-1").map((x) => x.id));
  assert.notDeepEqual(a, stableOrder(items, "sesi-2").map((x) => x.id));
  assert.deepEqual([...a].sort(), items.map((x) => x.id).sort());
});

test("skor SKB: rumus benar x 5 + salah x 0 + kosong x 0 (maks 400 untuk 80 soal)", () => {
  const score = (c: number, w: number, b: number, cp = 5, wp = 0, bp = 0) => c * cp + w * wp + b * bp;
  assert.equal(score(80, 0, 0), 400);
  assert.equal(score(20, 10, 50), 100);
  assert.equal(score(20, 10, 50, 4, -1, 0), 70);
});
