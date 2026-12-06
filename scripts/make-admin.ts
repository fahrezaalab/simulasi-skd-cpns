/**
 * Jadikan akun sebagai admin.
 * Pemakaian: npm run db:make-admin -- email@contoh.id
 */
import { Client } from "pg";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Sertakan email. Contoh: npm run db:make-admin -- admin@contoh.id");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi di .env.local");

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const res = await client.query("update users set role = 'admin', updated_at = now() where email = $1 returning name", [email]);
  await client.end();

  if (res.rowCount === 0) throw new Error(`Akun ${email} tidak ditemukan. Daftar dulu lewat /daftar.`);
  console.log(`✔ ${res.rows[0].name} <${email}> sekarang admin.`);
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
