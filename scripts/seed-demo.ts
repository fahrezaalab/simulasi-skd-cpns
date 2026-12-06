/**
 * Buat dua akun demo (peserta dan admin) untuk presentasi atau uji coba.
 * Kata sandi diacak setiap dijalankan dan hanya dicetak sekali di terminal; tidak ada kata sandi bawaan.
 * Jangan jalankan di produksi untuk pengguna sungguhan; hapus atau nonaktifkan akun demo setelah selesai.
 * Pemakaian: npm run db:seed-demo
 */
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { Client } from "pg";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

const accounts = [
  { email: "peserta.demo@siapskd.test", name: "Peserta Demo", role: "peserta" },
  { email: "admin.demo@siapskd.test", name: "Admin Demo", role: "admin" },
] as const;

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi di .env.local");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    for (const a of accounts) {
      const password = randomBytes(9).toString("base64url");
      const hash = await hashPassword(password);
      const existing = await client.query("select id from users where email = $1", [a.email]);
      let id: string;
      if (existing.rowCount) {
        id = existing.rows[0].id;
        await client.query("update users set role = $2, is_active = true, updated_at = now() where id = $1", [id, a.role]);
        await client.query("update accounts set password = $2, updated_at = now() where user_id = $1 and provider_id = 'credential'", [id, hash]);
      } else {
        id = randomUUID().replace(/-/g, "");
        await client.query("insert into users (id, name, email, email_verified, role, is_active) values ($1, $2, $3, true, $4, true)", [id, a.name, a.email, a.role]);
        await client.query("insert into accounts (id, account_id, provider_id, user_id, password) values ($1, $2, 'credential', $3, $4)", [randomUUID().replace(/-/g, ""), id, id, hash]);
      }
      console.log(`✔ ${a.role.padEnd(7)} ${a.email}  kata sandi: ${password}`);
    }
    console.log("Catat kata sandi di atas sekarang; tidak akan ditampilkan lagi.");
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
