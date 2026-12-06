import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SKB_GROUPS, SUBJECT_NAMES } from "@/config/categories";
import type { ExamLevel } from "@/config/levels";

export interface MiniGroup {
  code: string;
  name: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  score: number;
  max: number;
  percent: number;
  materiHref: string;
}

export interface MiniResult {
  sessionId: string;
  packageName: string;
  exam: "SKD" | "SKB";
  /** null = paket campuran semua level. */
  level: ExamLevel | null;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  score: number;
  max: number;
  percent: number;
  durationSeconds: number;
  finishedAt: Date;
  groups: MiniGroup[];
  mastered: MiniGroup[];
  improve: MiniGroup[];
  nextMini: { exam: "SKD" | "SKB"; level: ExamLevel; reason: string };
  fullTestLevel: ExamLevel;
}

const nextLevel = (l: ExamLevel): ExamLevel => (l === "easy" ? "normal" : "master");
const prevLevel = (l: ExamLevel): ExamLevel => (l === "master" ? "normal" : "easy");

/** Hasil Mini Tryout milik peserta; null bila bukan sesi Mini Tryout miliknya yang sudah selesai. */
export async function getMiniResult(sessionId: string, userId: string): Promise<MiniResult | null> {
  const head = await db.execute<{
    name: string; cat: string; level: ExamLevel | null; total_score: number; max_score: number | null; correct_count: number; wrong_count: number; blank_count: number;
    duration_seconds: number; finished_at: Date | string | null; order: string[];
  }>(sql`
    select p.name, c.code as cat, es.exam_level as level, r.total_score, r.max_score, r.correct_count, r.wrong_count, r.blank_count,
           r.duration_seconds, es.finished_at, es.question_order as "order"
      from exam_sessions es join exam_results r on r.session_id = es.id join exam_packages p on p.id = es.package_id join exam_categories c on c.id = p.category_id
     where es.id = ${sessionId} and es.user_id = ${userId} and es.exam_mode = 'mini'`);
  const h = head.rows[0];
  if (!h) return null;
  const exam: "SKD" | "SKB" = h.cat === "SKB" ? "SKB" : "SKD";

  const per = await db.execute<{ code: string; total: number; answered: number; correct: number; score: number }>(sql`
    select sj.code, count(*)::int as total, count(ea.option_id)::int as answered,
           count(*) filter (where qo.is_correct)::int as correct, coalesce(sum(qo.weight), 0)::int as score
      from exam_sessions es
      cross join lateral jsonb_array_elements_text(es.question_order) qid
      join questions q on q.id = qid::uuid join subjects sj on sj.id = q.subject_id
      left join exam_answers ea on ea.session_id = es.id and ea.question_id = q.id
      left join question_options qo on qo.id = ea.option_id
     where es.id = ${sessionId}
     group by sj.code, sj.sort_order order by sj.sort_order`);

  const groups: MiniGroup[] = per.rows.map((g) => {
    const wrong = g.answered - g.correct;
    const max = g.total * 5;
    const skb = SKB_GROUPS.find((x) => x.code === g.code);
    // SKD: TKP dinilai dari bobot 1-5, TWK/TIU dari benar x 5. SKB: persen soal benar.
    const percent = exam === "SKB" ? Math.round((g.correct / g.total) * 100) : max > 0 ? Math.round((g.score / max) * 100) : 0;
    return {
      code: g.code,
      name: skb?.name ?? SUBJECT_NAMES[g.code as keyof typeof SUBJECT_NAMES] ?? g.code,
      total: g.total,
      correct: g.correct,
      wrong: g.code === "TKP" ? 0 : wrong,
      blank: g.total - g.answered,
      score: g.score,
      max,
      percent,
      materiHref: `/materi/${skb?.slug ?? g.code.toLowerCase()}`,
    };
  });
  const max = h.max_score ?? h.order.length * 5;
  const percent = max > 0 ? Math.round((Number(h.total_score) / max) * 100) : 0;
  const level = h.level;
  const next = !level
    ? { exam, level: (percent >= 70 ? "normal" : "easy") as ExamLevel, reason: percent >= 70 ? `Capaianmu ${percent}% sudah baik. Coba Mini Tryout level NORMAL atau MASTER.` : `Capaianmu ${percent}%. Perkuat dasar dulu lewat Mini Tryout level EASY.` }
    : percent >= 70 && level !== "master"
    ? { exam, level: nextLevel(level), reason: `Capaianmu ${percent}% sudah baik, coba naik ke level ${nextLevel(level).toUpperCase()}.` }
    : percent < 40 && level !== "easy"
      ? { exam, level: prevLevel(level), reason: `Capaianmu ${percent}%. Perkuat dasar dulu di level ${prevLevel(level).toUpperCase()} sebelum melanjutkan.` }
      : { exam, level, reason: percent >= 70 ? "Pertahankan dengan mengulang di level MASTER untuk menjaga konsistensi." : `Ulangi level ${level.toUpperCase()} sampai capaianmu stabil di atas 70%.` };

  return {
    sessionId,
    packageName: h.name,
    exam,
    level,
    total: h.order.length,
    correct: Number(h.correct_count),
    wrong: Number(h.wrong_count),
    blank: Number(h.blank_count),
    score: Number(h.total_score),
    max,
    percent,
    durationSeconds: Number(h.duration_seconds),
    finishedAt: new Date(h.finished_at ?? Date.now()),
    groups,
    mastered: groups.filter((g) => g.percent >= 70),
    improve: groups.filter((g) => g.percent < 70),
    nextMini: next,
    fullTestLevel: !level ? (percent >= 70 ? "normal" : "easy") : percent >= 70 ? level : level === "easy" ? "easy" : prevLevel(level),
  };
}

export interface MiniHistoryItem {
  sessionId: string;
  packageName: string;
  exam: "SKD" | "SKB";
  level: ExamLevel | null;
  score: number;
  max: number;
  percent: number;
  date: string;
}

export interface MiniDashboard {
  history: MiniHistoryItem[];
  total: number;
  avgPercent: number | null;
  bestPercent: number | null;
}

export async function getMiniDashboard(userId: string): Promise<MiniDashboard> {
  try {
    const res = await db.execute<{ session_id: string; name: string; cat: string; level: ExamLevel | null; total_score: number; max_score: number | null; n: number; created_at: Date | string }>(sql`
      select r.session_id, p.name, c.code as cat, es.exam_level as level, r.total_score, r.max_score, jsonb_array_length(es.question_order)::int as n, r.created_at
        from exam_results r join exam_sessions es on es.id = r.session_id join exam_packages p on p.id = r.package_id join exam_categories c on c.id = p.category_id
       where r.user_id = ${userId} and es.exam_mode = 'mini' order by r.created_at desc limit 50`);
    const history: MiniHistoryItem[] = res.rows.map((r) => {
      const max = r.max_score ?? r.n * 5;
      return { sessionId: r.session_id, packageName: r.name, exam: r.cat === "SKB" ? "SKB" : "SKD", level: r.level, score: Number(r.total_score), max, percent: max > 0 ? Math.round((Number(r.total_score) / max) * 100) : 0, date: new Date(r.created_at).toISOString() };
    });
    if (history.length === 0) return { history, total: 0, avgPercent: null, bestPercent: null };
    return { history, total: history.length, avgPercent: Math.round(history.reduce((a, h) => a + h.percent, 0) / history.length), bestPercent: Math.max(...history.map((h) => h.percent)) };
  } catch {
    return { history: [], total: 0, avgPercent: null, bestPercent: null };
  }
}
