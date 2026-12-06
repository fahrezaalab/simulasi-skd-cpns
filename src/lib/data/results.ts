import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { examAnswers, examCategories, examPackages, examResults, examSessions, questionOptions, questions, subjects, topics } from "@/db/schema";
import { getPassingGrade } from "@/lib/data/settings";
import { evaluate, type Evaluation, type PassingGrade } from "@/lib/exam/scoring";
import type { SubjectCode } from "@/types";
import { SKB_GROUPS, type CategoryCode, type JobLevel } from "@/config/categories";

const isSkd = (c: string): c is SubjectCode => c === "TWK" || c === "TIU" || c === "TKP";

export interface SubjectBreakdown {
  total: number;
  answered: number;
  /** Hanya untuk TWK/TIU. */
  correct: number;
  wrong: number;
}

export interface ResultDetail {
  sessionId: string;
  status: "selesai" | "waktu_habis";
  packageName: string;
  packageSlug: string;
  startedAt: Date;
  finishedAt: Date;
  durationSeconds: number;
  totalScore: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  totalQuestions: number;
  breakdown: Record<SubjectCode, SubjectBreakdown>;
  evaluation: Evaluation;
  grade: PassingGrade;
}

/** Hasil satu sesi milik user (filter user_id di server). Null bila belum selesai atau bukan miliknya. */
export async function getResultDetail(sessionId: string, userId: string): Promise<ResultDetail | null> {
  const [row] = await db
    .select({
      session: examSessions,
      result: examResults,
      packageName: examPackages.name,
      packageSlug: examPackages.slug,
    })
    .from(examSessions)
    .innerJoin(examPackages, eq(examPackages.id, examSessions.packageId))
    .innerJoin(examResults, eq(examResults.sessionId, examSessions.id))
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!row || row.session.status === "berlangsung") return null;

  const order = row.session.questionOrder;
  const perSubject = await db
    .select({ code: subjects.code, n: sql<number>`count(*)::int` })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(inArray(questions.id, order))
    .groupBy(subjects.code);

  const answers = await db
    .select({ code: subjects.code, isCorrect: questionOptions.isCorrect })
    .from(examAnswers)
    .innerJoin(questionOptions, eq(questionOptions.id, examAnswers.optionId))
    .innerJoin(questions, eq(questions.id, examAnswers.questionId))
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(eq(examAnswers.sessionId, sessionId));

  const breakdown: Record<SubjectCode, SubjectBreakdown> = {
    TWK: { total: 0, answered: 0, correct: 0, wrong: 0 },
    TIU: { total: 0, answered: 0, correct: 0, wrong: 0 },
    TKP: { total: 0, answered: 0, correct: 0, wrong: 0 },
  };
  for (const p of perSubject) if (isSkd(p.code)) breakdown[p.code].total = p.n;
  for (const a of answers) {
    if (!isSkd(a.code)) continue;
    const b = breakdown[a.code];
    b.answered++;
    if (a.code !== "TKP") {
      if (a.isCorrect) b.correct++;
      else b.wrong++;
    }
  }

  const grade = await getPassingGrade();
  const r = row.result;
  const evaluation = evaluate(
    { TWK: r.scoreTwk, TIU: r.scoreTiu, TKP: r.scoreTkp },
    { TWK: breakdown.TWK.total, TIU: breakdown.TIU.total, TKP: breakdown.TKP.total },
    grade,
  );

  return {
    sessionId,
    status: row.session.status,
    packageName: row.packageName,
    packageSlug: row.packageSlug,
    startedAt: row.session.startedAt,
    finishedAt: row.session.finishedAt ?? r.createdAt,
    durationSeconds: r.durationSeconds,
    totalScore: r.totalScore,
    correctCount: r.correctCount,
    wrongCount: r.wrongCount,
    blankCount: r.blankCount,
    totalQuestions: order.length,
    breakdown,
    evaluation,
    grade,
  };
}

/** Apakah sesi ini milik user dan masih berlangsung (untuk mengarahkan kembali ke ujian). */
export async function isOwnRunningSession(sessionId: string, userId: string) {
  const [s] = await db
    .select({ id: examSessions.id })
    .from(examSessions)
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId), eq(examSessions.status, "berlangsung")))
    .limit(1);
  return Boolean(s);
}

/** Kategori ujian (SKD/SKB) sebuah sesi milik user; null bila bukan miliknya. */
export async function getSessionCategory(sessionId: string, userId: string): Promise<CategoryCode | null> {
  const [r] = await db
    .select({ code: examCategories.code })
    .from(examSessions)
    .innerJoin(examPackages, eq(examPackages.id, examSessions.packageId))
    .innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId))
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  return r ? (r.code === "SKB" ? "SKB" : "SKD") : null;
}

export interface SkbGroupResult {
  code: string;
  name: string;
  short: string;
  slug: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  /** Persentase soal benar di kelompok ini (0-100). */
  percent: number;
  /** Topik yang paling sering salah/kosong pada kelompok ini. */
  weakTopics: string[];
}

export interface SkbResultDetail {
  sessionId: string;
  status: "selesai" | "waktu_habis";
  packageName: string;
  packageSlug: string;
  level: JobLevel | null;
  startedAt: Date;
  finishedAt: Date;
  durationSeconds: number;
  totalQuestions: number;
  totalScore: number;
  maxScore: number;
  percent: number;
  correct: number;
  wrong: number;
  blank: number;
  groups: SkbGroupResult[];
  recommendations: SkbGroupResult[];
}

/** Hasil SKB satu sesi: ringkasan nilai dan analisis per kelompok kompetensi. */
export async function getSkbResult(sessionId: string, userId: string): Promise<SkbResultDetail | null> {
  const [row] = await db
    .select({ session: examSessions, result: examResults, name: examPackages.name, slug: examPackages.slug, level: examPackages.level })
    .from(examSessions)
    .innerJoin(examPackages, eq(examPackages.id, examSessions.packageId))
    .innerJoin(examResults, eq(examResults.sessionId, examSessions.id))
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!row || row.session.status === "berlangsung") return null;

  const order = row.session.questionOrder;
  const qs = await db
    .select({ id: questions.id, code: subjects.code, topic: topics.name })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .leftJoin(topics, eq(topics.id, questions.topicId))
    .where(inArray(questions.id, order));
  const ans = await db
    .select({ questionId: examAnswers.questionId, isCorrect: questionOptions.isCorrect })
    .from(examAnswers)
    .leftJoin(questionOptions, eq(questionOptions.id, examAnswers.optionId))
    .where(eq(examAnswers.sessionId, sessionId));
  const byQ = new Map(ans.map((a) => [a.questionId, a]));

  const acc = new Map<string, { total: number; correct: number; wrong: number; blank: number; topics: Map<string, number> }>();
  for (const q of qs) {
    const g = acc.get(q.code) ?? { total: 0, correct: 0, wrong: 0, blank: 0, topics: new Map() };
    const a = byQ.get(q.id);
    g.total++;
    if (!a || a.isCorrect === null) g.blank++;
    else if (a.isCorrect) g.correct++;
    else g.wrong++;
    if (!(a?.isCorrect) && q.topic) g.topics.set(q.topic, (g.topics.get(q.topic) ?? 0) + 1);
    acc.set(q.code, g);
  }

  const groups: SkbGroupResult[] = SKB_GROUPS.filter((g) => acc.has(g.code)).map((g) => {
    const a = acc.get(g.code)!;
    return {
      code: g.code,
      name: g.name,
      short: g.short,
      slug: g.slug,
      total: a.total,
      correct: a.correct,
      wrong: a.wrong,
      blank: a.blank,
      percent: Math.round((a.correct / a.total) * 100),
      weakTopics: [...a.topics.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([t]) => t),
    };
  });

  const r = row.result;
  const maxScore = r.maxScore ?? order.length * 5;
  return {
    sessionId,
    status: row.session.status,
    packageName: row.name,
    packageSlug: row.slug,
    level: row.level,
    startedAt: row.session.startedAt,
    finishedAt: row.session.finishedAt ?? r.createdAt,
    durationSeconds: r.durationSeconds,
    totalQuestions: order.length,
    totalScore: r.totalScore,
    maxScore,
    percent: maxScore > 0 ? Math.round((r.totalScore / maxScore) * 100) : 0,
    correct: r.correctCount,
    wrong: r.wrongCount,
    blank: r.blankCount,
    groups,
    recommendations: [...groups].filter((g) => g.percent < 70).sort((a, b) => a.percent - b.percent).slice(0, 3),
  };
}
