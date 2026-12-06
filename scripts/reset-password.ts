/**
 * Reset password akun (tanpa email). Membuat password sementara acak dan mencetaknya SATU KALI di terminal.
 * Pemakaian: npm run db:reset-password -- email@contoh.id
 */
import { randomBytes } from "node:crypto";
import { Client } from "pg";
import { hashPassword } from "better-auth/crypto";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Sertakan email. Contoh: npm run db:reset-password -- email@contoh.id");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi di .env.local");

  const password = randomBytes(12).toString("base64url");
  const hash = await hashPassword(password);

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const u = await client.query("select id, name from users where email = $1", [email]);
  if (u.rowCount === 0) {
    await client.end();
    throw new Error(`Akun ${email} tidak ditemukan.`);
  }
  const res = await client.query(
    "update accounts set password = $1, updated_at = now() where user_id = $2 and provider_id = 'credential'",
    [hash, u.rows[0].id],
  );
  // Keluarkan sesi lama agar login ulang dengan password baru.
  await client.query("update users set must_change_password = true where id = $1", [u.rows[0].id]);
  await client.query("delete from sessions where user_id = $1", [u.rows[0].id]);
  await client.end();
  if (res.rowCount === 0) throw new Error(`Akun ${email} tidak punya login email+password.`);
  console.log(`✔ Password ${email} direset. Password sementara: ${password}`);
  console.log("Pengguna diminta membuat password baru saat masuk.");
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
