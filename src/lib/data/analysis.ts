import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SUBJECT_SHORT, type AnySubjectCode } from "@/config/categories";
import { EXAM_LEVELS, LEVEL_INFO, type ExamLevel } from "@/config/levels";

export type AnalysisExam = "SKD" | "SKB";

export interface LevelStat { level: ExamLevel; count: number; avgPercent: number | null }
export interface CategoryLevelCell { percent: number; sessions: number }
export interface CategoryRow {
  exam: AnalysisExam;
  code: string;
  name: string;
  cells: Record<ExamLevel, CategoryLevelCell | null>;
}
export interface TrendRow { label: string; exam: AnalysisExam; mode: "full" | "mini"; level: ExamLevel; percent: number }
export interface StudyTip { text: string; href: string }

export interface Analysis {
  fullByLevel: Record<AnalysisExam, LevelStat[]>;
  miniByLevel: Record<AnalysisExam, LevelStat[]>;
  categories: CategoryRow[];
  trend: TrendRow[];
  tips: StudyTip[];
  totalSessions: number;
}

const emptyLevels = (): LevelStat[] => EXAM_LEVELS.map((level) => ({ level, count: 0, avgPercent: null }));

/** Analisis performa per jenis ujian, level, dan kategori. Hanya sesi yang sudah selesai. */
export async function getAnalysis(userId: string): Promise<Analysis> {
  const sess = await db.execute<{ id: string; exam: string; mode: string; level: ExamLevel | null; percent: number; finished: Date | string }>(sql`
    select es.id, c.code as exam, es.exam_mode as mode, es.exam_level as level,
           case when coalesce(r.max_score,0) > 0 then round(r.total_score * 100.0 / r.max_score)::int else 0 end as percent,
           es.finished_at as finished
      from exam_sessions es join exam_results r on r.session_id = es.id
      join exam_packages p on p.id = es.package_id join exam_categories c on c.id = p.category_id
     where es.user_id = ${userId} and es.finished_at is not null
     order by es.finished_at asc`);

  const per = await db.execute<{ exam: string; level: ExamLevel | null; code: string; sessions: number; total: number; score: number }>(sql`
    select c.code as exam, es.exam_level as level, sj.code, count(distinct es.id)::int as sessions,
           count(*)::int as total, coalesce(sum(qo.weight), 0)::int as score
      from exam_sessions es join exam_packages p on p.id = es.package_id join exam_categories c on c.id = p.category_id
      cross join lateral jsonb_array_elements_text(es.question_order) qid
      join questions q on q.id = qid::uuid join subjects sj on sj.id = q.subject_id
      left join exam_answers ea on ea.session_id = es.id and ea.question_id = q.id
      left join question_options qo on qo.id = ea.option_id
     where es.user_id = ${userId} and es.finished_at is not null and es.exam_level is not null
     group by c.code, es.exam_level, sj.code`);

  const full = { SKD: emptyLevels(), SKB: emptyLevels() };
  const mini = { SKD: emptyLevels(), SKB: emptyLevels() };
  const acc = new Map<string, { sum: number; n: number }>();
  const trend: TrendRow[] = [];
  const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
  for (const s of sess.rows) {
    if (!s.level) continue;
    const exam: AnalysisExam = s.exam === "SKB" ? "SKB" : "SKD";
    const mode = s.mode === "mini" ? "mini" : "full";
    const k = `${mode}|${exam}|${s.level}`;
    const a = acc.get(k) ?? { sum: 0, n: 0 };
    a.sum += s.percent; a.n += 1; acc.set(k, a);
    trend.push({ label: dateFmt.format(new Date(s.finished)), exam, mode, level: s.level, percent: s.percent });
  }
  for (const [k, a] of acc) {
    const [mode, exam, level] = k.split("|") as ["full" | "mini", AnalysisExam, ExamLevel];
    const target = (mode === "mini" ? mini : full)[exam].find((x) => x.level === level)!;
    target.count = a.n; target.avgPercent = Math.round(a.sum / a.n);
  }

  const rowMap = new Map<string, CategoryRow>();
  for (const g of per.rows) {
    if (!g.level) continue;
    const exam: AnalysisExam = g.exam === "SKB" ? "SKB" : "SKD";
    const key = `${exam}|${g.code}`;
    const row = rowMap.get(key) ?? {
      exam, code: g.code, name: SUBJECT_SHORT[g.code as AnySubjectCode] ?? g.code,
      cells: { easy: null, normal: null, master: null },
    };
    row.cells[g.level] = { percent: g.total > 0 ? Math.round((g.score / (g.total * 5)) * 100) : 0, sessions: g.sessions };
    rowMap.set(key, row);
  }
  const categories = [...rowMap.values()].sort((a, b) => a.exam.localeCompare(b.exam) || a.code.localeCompare(b.code));

  return { fullByLevel: full, miniByLevel: mini, categories, trend, tips: buildTips(categories), totalSessions: trend.length };
}

/** Rekomendasi belajar dari persentase per kategori dan level. */
export function buildTips(categories: CategoryRow[]): StudyTip[] {
  const tips: StudyTip[] = [];
  for (const r of categories) {
    const miniHref = `/mini`;
    const cell = (l: ExamLevel) => r.cells[l];
    const label = `${r.exam} ${r.name}`;
    const e = cell("easy"), n = cell("normal"), m = cell("master");
    if (e && e.percent < 60) tips.push({ text: `${label} level EASY masih ${e.percent}%. Pelajari materinya, lalu ulangi Mini Tryout EASY.`, href: miniHref });
    else if (n && n.percent < 60) tips.push({ text: `${label} level NORMAL masih ${n.percent}%. Perbanyak latihan ${r.name} NORMAL sebelum mencoba MASTER.`, href: miniHref });
    else if (n && n.percent >= 75 && !m) tips.push({ text: `${label} NORMAL sudah ${n.percent}%. Siap mencoba MASTER.`, href: miniHref });
    else if (m && m.percent < 60) tips.push({ text: `${label} MASTER masih ${m.percent}%. Latih soal multi-konsep dan telaah pembahasan.`, href: miniHref });
  }
  return tips.slice(0, 8);
}

export const levelName = (l: ExamLevel) => LEVEL_INFO[l].label;
