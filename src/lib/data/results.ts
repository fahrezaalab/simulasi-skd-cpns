import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { examAnswers, examPackages, examResults, examSessions, questionOptions, questions, subjects } from "@/db/schema";
import { getPassingGrade } from "@/lib/data/settings";
import { evaluate, type Evaluation, type PassingGrade } from "@/lib/exam/scoring";
import type { SubjectCode } from "@/types";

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
  for (const p of perSubject) breakdown[p.code].total = p.n;
  for (const a of answers) {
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
