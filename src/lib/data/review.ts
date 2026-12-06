import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { examAnswers, examPackages, examSessions, questionOptions, questions, subjects, topics } from "@/db/schema";
import { stableOrder } from "@/lib/exam/order";
import type { ReviewItem, ReviewStatus } from "@/lib/review/types";

export interface ReviewData {
  sessionId: string;
  packageName: string;
  items: ReviewItem[];
}

/**
 * Data pembahasan satu sesi. HANYA untuk sesi milik user yang sudah selesai;
 * selama ujian berlangsung fungsi ini mengembalikan null sehingga kunci jawaban tidak bisa bocor.
 */
export async function getReview(sessionId: string, userId: string): Promise<ReviewData | null> {
  const [s] = await db
    .select({ session: examSessions, packageName: examPackages.name, shuffleOptions: examPackages.shuffleOptions })
    .from(examSessions)
    .innerJoin(examPackages, eq(examPackages.id, examSessions.packageId))
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!s || s.session.status === "berlangsung") return null;

  const order = s.session.questionOrder;
  const qRows = await db
    .select({
      id: questions.id,
      body: questions.body,
      imageId: questions.imageId,
      explanation: questions.explanation,
      tips: questions.tips,
      subject: subjects.code,
      topic: topics.name,
    })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .leftJoin(topics, eq(topics.id, questions.topicId))
    .where(inArray(questions.id, order));
  const oRows = await db.select().from(questionOptions).where(inArray(questionOptions.questionId, order)).orderBy(asc(questionOptions.label));
  const aRows = await db.select().from(examAnswers).where(eq(examAnswers.sessionId, sessionId));

  const qMap = new Map(qRows.map((q) => [q.id, q]));
  const answers = new Map(aRows.map((a) => [a.questionId, a]));

  const items: ReviewItem[] = [];
  order.forEach((qid, i) => {
    const q = qMap.get(qid);
    if (!q) return;
    let opts = oRows.filter((o) => o.questionId === qid);
    if (s.shuffleOptions) opts = stableOrder(opts, sessionId); // urutan sama dengan saat ujian
    const ans = answers.get(qid);
    const chosen = opts.find((o) => o.id === ans?.optionId);
    const weighted = q.subject === "TKP";
    const maxPoints = Math.max(0, ...opts.map((o) => o.weight));
    const earned = chosen?.weight ?? 0;
    let status: ReviewStatus;
    if (!chosen) status = "kosong";
    else if (weighted) status = earned === maxPoints ? "benar" : "sebagian";
    else status = chosen.isCorrect ? "benar" : "salah";

    items.push({
      number: i + 1,
      questionId: qid,
      subject: q.subject,
      topic: q.topic,
      body: q.body,
      imageId: q.imageId,
      options: opts.map((o) => ({ id: o.id, label: o.label, body: o.body, weight: o.weight, isCorrect: o.isCorrect, reason: o.reason, isChosen: o.id === chosen?.id })),
      status,
      earned,
      maxPoints,
      doubtful: ans?.isDoubtful ?? false,
      explanation: q.explanation,
      tips: q.tips,
      extras: [],
      weighted,
    });
  });

  return { sessionId, packageName: s.packageName, items };
}
