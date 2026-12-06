import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SKB_CATEGORY_ID, SKD_CATEGORY_ID } from "@/db/schema";

export interface AdminStats {
  users: { total: number; active: number; admins: number; newThisWeek: number };
  exams: { started: number; finished: number; running: number };
  results: { skd: number; skb: number };
  bank: { code: string; name: string; categoryCode: string; questions: number }[];
  packages: { total: number; active: number };
  daily: { day: string; skd: number; skb: number }[];
  recent: { sessionId: string; name: string; email: string; category: string; package: string; total: number; max: number | null; createdAt: string }[];
}

const n = (x: unknown) => Number(x ?? 0);

export async function getAdminStats(): Promise<AdminStats> {
  const [u, e, r, bank, pk, daily, recent] = await Promise.all([
    db.execute<{ total: number; active: number; admins: number; new_week: number }>(sql`
      select count(*)::int total, count(*) filter (where is_active)::int active, count(*) filter (where role='admin')::int admins,
             count(*) filter (where created_at >= now() - interval '7 days')::int new_week from users`),
    db.execute<{ started: number; finished: number; running: number }>(sql`
      select count(*)::int started, count(*) filter (where status <> 'berlangsung')::int finished, count(*) filter (where status = 'berlangsung')::int running from exam_sessions`),
    db.execute<{ skd: number; skb: number }>(sql`
      select count(*) filter (where p.category_id = ${SKD_CATEGORY_ID})::int skd, count(*) filter (where p.category_id = ${SKB_CATEGORY_ID})::int skb
        from exam_results r join exam_packages p on p.id = r.package_id`),
    db.execute<{ code: string; name: string; category: string; n: number }>(sql`
      select s.code, s.name, c.code as category, count(q.id) filter (where q.is_active)::int as n
        from subjects s join exam_categories c on c.id = s.category_id left join questions q on q.subject_id = s.id
       group by s.code, s.name, c.code, s.sort_order order by s.sort_order`),
    db.execute<{ total: number; active: number }>(sql`select count(*)::int total, count(*) filter (where is_active)::int active from exam_packages`),
    db.execute<{ day: string; skd: number; skb: number }>(sql`
      select to_char(d, 'YYYY-MM-DD') as day,
             coalesce(count(r.id) filter (where p.category_id = ${SKD_CATEGORY_ID}), 0)::int as skd,
             coalesce(count(r.id) filter (where p.category_id = ${SKB_CATEGORY_ID}), 0)::int as skb
        from generate_series((now() at time zone 'Asia/Jakarta')::date - 13, (now() at time zone 'Asia/Jakarta')::date, interval '1 day') d
        left join exam_results r on (r.created_at at time zone 'Asia/Jakarta')::date = d::date
        left join exam_packages p on p.id = r.package_id
       group by d order by d`),
    db.execute<{ session_id: string; name: string; email: string; category: string; package: string; total_score: number; max_score: number | null; created_at: Date | string }>(sql`
      select r.session_id, u.name, u.email, c.code as category, p.name as package, r.total_score, r.max_score, r.created_at
        from exam_results r join users u on u.id = r.user_id join exam_packages p on p.id = r.package_id join exam_categories c on c.id = p.category_id
       order by r.created_at desc limit 8`),
  ]);
  const U = u.rows[0], E = e.rows[0], R = r.rows[0], P = pk.rows[0];
  return {
    users: { total: n(U?.total), active: n(U?.active), admins: n(U?.admins), newThisWeek: n(U?.new_week) },
    exams: { started: n(E?.started), finished: n(E?.finished), running: n(E?.running) },
    results: { skd: n(R?.skd), skb: n(R?.skb) },
    bank: bank.rows.map((b) => ({ code: b.code, name: b.name, categoryCode: b.category, questions: n(b.n) })),
    packages: { total: n(P?.total), active: n(P?.active) },
    daily: daily.rows.map((d) => ({ day: d.day, skd: n(d.skd), skb: n(d.skb) })),
    recent: recent.rows.map((x) => ({ sessionId: x.session_id, name: x.name, email: x.email, category: x.category, package: x.package, total: n(x.total_score), max: x.max_score, createdAt: new Date(x.created_at).toISOString() })),
  };
}

export interface AdminResultRow {
  sessionId: string;
  name: string;
  email: string;
  category: string;
  package: string;
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  max: number | null;
  twk: number;
  tiu: number;
  tkp: number;
  isPassed: boolean | null;
  durationSeconds: number;
  createdAt: string;
}

export async function listAdminResults(opts: { category?: "SKD" | "SKB"; q?: string; limit?: number }): Promise<AdminResultRow[]> {
  const like = opts.q ? `%${opts.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%` : null;
  const res = await db.execute<{
    session_id: string; name: string; email: string; category: string; package: string; correct_count: number; wrong_count: number; blank_count: number;
    total_score: number; max_score: number | null; score_twk: number; score_tiu: number; score_tkp: number; is_passed: boolean | null; duration_seconds: number; created_at: Date | string;
  }>(sql`
    select r.session_id, u.name, u.email, c.code as category, p.name as package, r.correct_count, r.wrong_count, r.blank_count,
           r.total_score, r.max_score, r.score_twk, r.score_tiu, r.score_tkp, r.is_passed, r.duration_seconds, r.created_at
      from exam_results r join users u on u.id = r.user_id join exam_packages p on p.id = r.package_id join exam_categories c on c.id = p.category_id
     where (${opts.category ?? null}::text is null or c.code = ${opts.category ?? null})
       and (${like}::text is null or u.name ilike ${like} or u.email ilike ${like})
     order by r.created_at desc limit ${opts.limit ?? 200}`);
  return res.rows.map((x) => ({
    sessionId: x.session_id, name: x.name, email: x.email, category: x.category, package: x.package,
    correct: n(x.correct_count), wrong: n(x.wrong_count), blank: n(x.blank_count), total: n(x.total_score), max: x.max_score,
    twk: n(x.score_twk), tiu: n(x.score_tiu), tkp: n(x.score_tkp), isPassed: x.is_passed, durationSeconds: n(x.duration_seconds), createdAt: new Date(x.created_at).toISOString(),
  }));
}

export type LevelUsageRow = { exam: string; mode: string; level: string; sessions: number; avgPercent: number };

/** Sesi selesai per jenis ujian, mode (full/mini), dan level. */
export async function getLevelUsage(): Promise<LevelUsageRow[]> {
  const r = await db.execute<LevelUsageRow>(sql`
    select c.code as exam, es.exam_mode::text as mode, es.exam_level::text as level, count(*)::int as sessions,
           coalesce(round(avg(case when coalesce(res.max_score,0) > 0 then res.total_score * 100.0 / res.max_score end)), 0)::int as "avgPercent"
      from exam_sessions es join exam_results res on res.session_id = es.id
      join exam_packages p on p.id = es.package_id join exam_categories c on c.id = p.category_id
     where es.finished_at is not null and es.exam_level is not null
     group by c.code, es.exam_mode, es.exam_level order by c.code, es.exam_mode, es.exam_level`);
  return r.rows;
}
