/**
 * Memeriksa kecukupan kolam soal dan status 6 Full Test pada database yang dipakai DATABASE_URL
 * (aman untuk produksi: hanya membaca). Jalankan: npm run check:pools
 */
import pg from "pg";

try { process.loadEnvFile(".env.local"); } catch { /* pakai env yang sudah ada */ }

const NEED: Record<string, number> = { TWK: 30, TIU: 35, TKP: 45 };
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
let bad = 0;
const pools = await client.query(
  `select s.code, q.exam_level lv, count(*)::int n from questions q join subjects s on s.id=q.subject_id
   where q.is_active and q.seed_key is not null and s.code in ('TWK','TIU','TKP') group by 1,2 order by 1,2`,
);
for (const r of pools.rows) {
  const ok = r.n >= NEED[r.code];
  if (!ok) bad++;
  console.log(`${ok ? "OK  " : "KURANG"} ${r.code} ${r.lv}: ${r.n}/${NEED[r.code]}`);
}
const pk = await client.query(`select slug,is_active from exam_packages where slug ~ '^(skd|skb)-full-(easy|normal|master)$' order by 1`);
for (const r of pk.rows) {
  if (!r.is_active) bad++;
  console.log(`${r.is_active ? "AKTIF" : "TERKUNCI"} ${r.slug}`);
}
await client.end();
if (bad) { console.error(`\n${bad} masalah.`); process.exit(1); }
console.log("\nSemua kolam cukup dan 6 Full Test aktif.");
