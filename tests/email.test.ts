import { test } from "node:test";
import assert from "node:assert/strict";
import { resetPasswordEmail } from "../src/lib/email";

test("email reset: HTML dan teks memuat tautan, nama aman, dan catatan keamanan", () => {
  const url = "https://contoh.id/api/auth/reset-password/abc?callbackURL=%2Freset-password";
  const { subject, html, text } = resetPasswordEmail('Budi <script>alert(1)</script>', url);
  assert.match(subject, /SiapSKD/);
  assert.ok(text.includes(url));
  assert.ok(html.includes("Atur ulang password"));
  assert.ok(html.includes("callbackURL=%2Freset-password"));
  assert.ok(!html.includes("<script>"));
  assert.match(html, /1 jam/);
  assert.match(html, /abaikan email ini/);
  assert.match(html, /tidak berafiliasi dengan BKN/);
});
