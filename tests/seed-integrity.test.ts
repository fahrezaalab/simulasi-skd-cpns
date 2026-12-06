import assert from "node:assert/strict";
import { test } from "node:test";
import { skbPackageSeeds, skbQuestions } from "../src/db/seed/skb-catalog";
import { tiuSeeds } from "../src/db/seed/tiu";
import { tkpSeeds } from "../src/db/seed/tkp";
import { twkSeeds } from "../src/db/seed/twk";

test("SKD: 30 TWK, 35 TIU, 45 TKP dengan lima opsi dan kunci tunggal", () => {
  assert.equal(twkSeeds.length, 30);
  assert.equal(tiuSeeds.length, 35);
  assert.equal(tkpSeeds.length, 45);
  for (const s of [...twkSeeds, ...tiuSeeds]) {
    assert.equal(s.options.length, 5, s.code);
    assert.equal(new Set(s.options).size, 5, `${s.code}: opsi kembar`);
    assert.ok(s.key >= 0 && s.key <= 4, s.code);
  }
});

test("TKP: setiap soal memiliki bobot 1 sampai 5 tepat satu kali", () => {
  for (const s of tkpSeeds) assert.deepEqual(s.options.map((o) => o[1]).sort(), [1, 2, 3, 4, 5], s.code);
});

test("kode soal unik di seluruh bank soal", () => {
  const codes = [...twkSeeds, ...tiuSeeds, ...tkpSeeds].map((s) => s.code).concat(skbQuestions.map((q) => q.code));
  assert.equal(new Set(codes).size, codes.length);
});

test("SKB: setiap soal punya 5 opsi, satu kunci, alasan untuk pengecoh, contoh penerapan, dan referensi", () => {
  for (const q of skbQuestions) {
    assert.equal(q.options.length, 5, q.code);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1, q.code);
    assert.equal(new Set(q.options.map((o) => o.body)).size, 5, `${q.code}: opsi kembar`);
    for (const o of q.options) if (!o.isCorrect) assert.ok(o.reason && o.reason.length > 3, `${q.code}: alasan pengecoh kosong`);
    assert.ok(q.explain.length > 20 && q.application.length > 10 && q.reference.length > 5, q.code);
  }
});

test("SKB Full Test: tepat 80 soal dan 90 menit; komposisi per kelompok sesuai rancangan", () => {
  const full = skbPackageSeeds.find((p) => p.slug === "skb-pranata-komputer-full-test");
  assert.ok(full);
  assert.equal(full.ids.length, 80);
  assert.equal(new Set(full.ids).size, 80);
  assert.equal(full.duration, 90);
  const count = (g: string) => skbQuestions.filter((q) => q.group === g && q.inFull).length;
  assert.deepEqual(["PEM", "DB", "JAR", "KEM", "ANA", "DAT"].map(count), [16, 14, 14, 14, 12, 10]);
});

test("SKB: 8 paket (1 full + 7 latihan) dan setiap latihan tidak kosong", () => {
  assert.equal(skbPackageSeeds.length, 8);
  assert.equal(skbPackageSeeds.filter((p) => p.kind === "skb_latihan").length, 7);
  for (const p of skbPackageSeeds) assert.ok(p.ids.length >= 9, p.slug);
});

test("posisi kunci jawaban SKB bervariasi (tidak didominasi satu huruf)", () => {
  const dist = [0, 0, 0, 0, 0];
  for (const q of skbQuestions) dist[q.options.findIndex((o) => o.isCorrect)]++;
  for (const n of dist) assert.ok(n / skbQuestions.length < 0.4, `distribusi kunci timpang: ${dist}`);
});
