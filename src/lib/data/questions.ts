import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import type { AnySubjectCode } from "@/config/categories";
import { questionOptions, questions, subjects, topics } from "@/db/schema";

export interface QuestionFilters {
  subject?: AnySubjectCode;
  difficulty?: "mudah" | "sedang" | "sulit";
  examLevel?: "easy" | "normal" | "master";
  status?: "aktif" | "nonaktif";
  q?: string;
  page?: number;
}

export const PAGE_SIZE = 15;

export async function listQuestions(f: QuestionFilters) {
  const where = and(
    f.subject ? eq(subjects.code, f.subject) : undefined,
    f.difficulty ? eq(questions.difficulty, f.difficulty) : undefined,
    f.examLevel ? eq(questions.examLevel, f.examLevel) : undefined,
    f.status ? eq(questions.isActive, f.status === "aktif") : undefined,
    f.q ? or(ilike(questions.body, `%${f.q.replace(/[%_\\]/g, "\\$&")}%`), ilike(questions.seedKey, `%${f.q.replace(/[%_\\]/g, "\\$&")}%`)) : undefined,
  );
  const page = Math.max(1, f.page ?? 1);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: questions.id,
        seedKey: questions.seedKey,
        subject: subjects.code,
        topic: topics.name,
        body: questions.body,
        difficulty: questions.difficulty,
        examLevel: questions.examLevel,
        isActive: questions.isActive,
        hasImage: sql<boolean>`${questions.imageId} is not null`,
        updatedAt: questions.updatedAt,
      })
      .from(questions)
      .innerJoin(subjects, eq(subjects.id, questions.subjectId))
      .leftJoin(topics, eq(topics.id, questions.topicId))
      .where(where)
      .orderBy(asc(subjects.sortOrder), asc(questions.seedKey), desc(questions.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(questions).innerJoin(subjects, eq(subjects.id, questions.subjectId)).where(where),
  ]);

  return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getQuestion(id: string) {
  const [q] = await db
    .select({
      id: questions.id,
      subject: subjects.code,
      topicId: questions.topicId,
      body: questions.body,
      imageId: questions.imageId,
      difficulty: questions.difficulty,
      examLevel: questions.examLevel,
      explanation: questions.explanation,
      tips: questions.tips,
      applicationExample: questions.applicationExample,
      reference: questions.reference,
      level: questions.level,
      isActive: questions.isActive,
      seedKey: questions.seedKey,
    })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(eq(questions.id, id))
    .limit(1);
  if (!q) return null;
  const options = await db.select().from(questionOptions).where(eq(questionOptions.questionId, id)).orderBy(asc(questionOptions.label));
  return { ...q, options };
}

export async function listTopics() {
  return db
    .select({ id: topics.id, name: topics.name, slug: topics.slug, subject: subjects.code })
    .from(topics)
    .innerJoin(subjects, eq(subjects.id, topics.subjectId))
    .orderBy(asc(subjects.sortOrder), asc(topics.sortOrder));
}

export async function questionStats() {
  const rows = await db
    .select({ subject: subjects.code, total: count(), active: sql<number>`count(*) filter (where ${questions.isActive})` })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .groupBy(subjects.code, subjects.sortOrder)
    .orderBy(asc(subjects.sortOrder));
  return rows.map((r) => ({ subject: r.subject, total: Number(r.total), active: Number(r.active) }));
}

/** Statistik jumlah soal per jenis ujian, kategori, level, dan status publikasi (untuk admin). */
export async function levelStats() {
  const rows = await db
    .select({
      exam: sql<string>`case when ${subjects.code} in ('TWK','TIU','TKP') then 'SKD' else 'SKB' end`,
      code: subjects.code,
      level: questions.examLevel,
      published: sql<number>`count(*) filter (where ${questions.isActive})::int`,
      draft: sql<number>`count(*) filter (where not ${questions.isActive})::int`,
    })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .groupBy(subjects.code, questions.examLevel);
  return rows.map((r) => ({ ...r, published: Number(r.published), draft: Number(r.draft) }));
}
