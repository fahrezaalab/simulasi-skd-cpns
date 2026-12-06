import { test } from "node:test";
import assert from "node:assert/strict";
import { MINI_KINDS } from "../src/config/levels";
import { parseMiniOverrides, validateMiniInput } from "../src/config/mini-config";

const campuran = MINI_KINDS.find((k) => k.slug === "skd-campuran")!;
const twk = MINI_KINDS.find((k) => k.slug === "skd-twk")!;

test("Mini config: masukan valid diterima", () => {
  assert.equal(validateMiniInput(campuran, 15, { TWK: 4, TIU: 4, TKP: 4 }), null);
  assert.equal(validateMiniInput(twk, 20, { TWK: 25 }), null);
});

test("Mini config: durasi, total, dan kategori tidak valid ditolak", () => {
  assert.ok(validateMiniInput(campuran, 3, { TWK: 3, TIU: 3, TKP: 4 }));
  assert.ok(validateMiniInput(campuran, 61, { TWK: 3, TIU: 3, TKP: 4 }));
  assert.ok(validateMiniInput(campuran, 12, { TWK: 1, TIU: 1, TKP: 1 }));
  assert.ok(validateMiniInput(campuran, 12, { TWK: 20, TIU: 20, TKP: 20 }));
  assert.ok(validateMiniInput(campuran, 12, { TWK: 3.5, TIU: 3, TKP: 4 }));
  assert.ok(validateMiniInput(twk, 12, { TWK: 10, TIU: 5 }));
  assert.ok(validateMiniInput(twk, 12.5, { TWK: 10 }));
});

test("Mini config: nilai tersimpan rusak diabaikan", () => {
  const ov = parseMiniOverrides({ "skd-twk": { minutes: 20, composition: { TWK: 15 } }, "skd-tiu": { minutes: 1, composition: { TIU: 10 } }, "skd-tkp": "x" }, MINI_KINDS);
  assert.deepEqual(Object.keys(ov), ["skd-twk"]);
  assert.deepEqual(parseMiniOverrides(null, MINI_KINDS), {});
});
