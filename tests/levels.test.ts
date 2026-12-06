import assert from "node:assert/strict";
import { test } from "node:test";
import { FULL_COMPOSITION, MINI_KINDS, MINI_MINUTES, MINI_QUESTIONS, levelFromDifficulty } from "../src/config/levels";

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

test("komposisi Full Test: SKD 110 (30/35/45) dan SKB 80", () => {
  assert.equal(sum(FULL_COMPOSITION.SKD), 110);
  assert.deepEqual(FULL_COMPOSITION.SKD, { TWK: 30, TIU: 35, TKP: 45 });
  assert.equal(sum(FULL_COMPOSITION.SKB), 80);
});

test("Mini Tryout: 10 soal dan 12 menit; 4 kategori SKD dan 7 kategori SKB", () => {
  assert.equal(MINI_QUESTIONS, 10);
  assert.equal(MINI_MINUTES, 12);
  assert.equal(MINI_KINDS.filter((m) => m.exam === "SKD").length, 4);
  assert.equal(MINI_KINDS.filter((m) => m.exam === "SKB").length, 7);
  for (const m of MINI_KINDS) assert.equal(sum(m.composition), 10, m.slug);
  assert.deepEqual(MINI_KINDS.find((m) => m.slug === "skd-campuran")?.composition, { TWK: 3, TIU: 3, TKP: 4 });
  assert.deepEqual(MINI_KINDS.find((m) => m.slug === "skb-campuran")?.composition, { PEM: 2, DB: 2, JAR: 2, KEM: 1, ANA: 2, DAT: 1 });
});

test("pemetaan kesulitan lama ke level", () => {
  assert.equal(levelFromDifficulty("mudah"), "easy");
  assert.equal(levelFromDifficulty("sedang"), "normal");
  assert.equal(levelFromDifficulty("sulit"), "master");
});
