import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { startOrResumeSession, finishSession } from "../src/lib/exam/engine";
import { MINI_KINDS, EXAM_LEVELS } from "../src/config/levels";
const u = (await db.execute<{ id: string }>(sql`select id from users where email='sari@contoh.id'`)).rows[0].id;
// Hanya untuk basis data lokal/uji: menghapus sesi milik akun uji sebelum memeriksa.
await db.execute(sql`delete from exam_sessions where user_id = ${u}`);
let bad = 0;
for (const k of MINI_KINDS) for (const lv of EXAM_LEVELS) {
  const slug = `mini-${k.slug}-${lv}`;
  const r = await startOrResumeSession(u, slug);
  if (!r.ok) { console.log("FAIL start", slug, r.message); bad++; continue; }
  const rows = (await db.execute<{ code: string; lv: string; n: number; mins: number; mode: string; slvl: string }>(sql`
    select sj.code, q.exam_level as lv, count(*)::int n, round(extract(epoch from (es.expires_at-es.started_at))/60)::int mins, es.exam_mode as mode, es.exam_level as slvl
    from exam_sessions es cross join lateral jsonb_array_elements_text(es.question_order) qid
    join questions q on q.id=qid::uuid join subjects sj on sj.id=q.subject_id where es.id=${r.sessionId}
    group by sj.code, q.exam_level, es.expires_at, es.started_at, es.exam_mode, es.exam_level`)).rows;
  const total = rows.reduce((a, x) => a + x.n, 0);
  const comp: Record<string, number> = {}; rows.forEach((x) => (comp[x.code] = x.n));
  const okComp = JSON.stringify(Object.entries(comp).sort()) === JSON.stringify(Object.entries(k.composition).sort());
  const ok = total === 10 && okComp && rows.every((x) => x.lv === lv && x.mins === 12 && x.mode === "mini" && x.slvl === lv);
  if (!ok) { bad++; console.log("FAIL", slug, JSON.stringify(rows)); }
  await finishSession(r.sessionId, u); // selesai pertama
  await finishSession(r.sessionId, u); // kedua kali harus aman (idempoten)
}
console.log(bad === 0 ? `OK: ${MINI_KINDS.length * 3} kombinasi Mini lulus (10 soal, level murni, 12 menit, komposisi, selesai 2x aman)` : `${bad} gagal`);
process.exit(0);
