import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { startOrResumeSession, finishSession } from "../src/lib/exam/engine";
import { EXAM_LEVELS, FULL_COMPOSITION } from "../src/config/levels";

// Hanya untuk basis data lokal/uji: menghapus sesi milik akun uji sebelum memeriksa.
const u = (await db.execute<{ id: string }>(sql`select id from users where email='sari@contoh.id'`)).rows[0].id;
await db.execute(sql`delete from exam_sessions where user_id = ${u}`);
let bad = 0;
for (const exam of ["SKD", "SKB"] as const) for (const lv of EXAM_LEVELS) {
  const slug = `${exam.toLowerCase()}-full-${lv}`;
  const r = await startOrResumeSession(u, slug);
  if (!r.ok) { console.log("FAIL start", slug, r.message); bad++; continue; }
  const rows = (await db.execute<{ code: string; lv: string; n: number; mins: number }>(sql`
    select sj.code, q.exam_level as lv, count(*)::int n, round(extract(epoch from (es.expires_at-es.started_at))/60)::int mins
    from exam_sessions es cross join lateral jsonb_array_elements_text(es.question_order) qid
    join questions q on q.id=qid::uuid join subjects sj on sj.id=q.subject_id where es.id=${r.sessionId}
    group by sj.code, q.exam_level, es.expires_at, es.started_at`)).rows;
  const total = rows.reduce((a, x) => a + x.n, 0);
  const comp = Object.fromEntries(rows.map((x) => [x.code, x.n]));
  const want = FULL_COMPOSITION[exam] as Record<string, number>;
  const ok = total === (exam === "SKD" ? 110 : 80) && JSON.stringify(Object.entries(comp).sort()) === JSON.stringify(Object.entries(want).sort())
    && rows.every((x) => x.lv === lv && x.mins === (exam === "SKD" ? 100 : 90));
  if (!ok) { bad++; console.log("FAIL", slug, total, JSON.stringify(comp)); }
  await finishSession(r.sessionId, u);
}
console.log(bad === 0 ? "OK: 6 Full Test level lulus (jumlah, komposisi, level murni, durasi)" : `${bad} gagal`);
process.exit(0);
