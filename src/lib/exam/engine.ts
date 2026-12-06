import "server-only";
import { packageReadiness } from "@/lib/data/readiness";
import { randomInt } from "node:crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { getPassingGrade } from "@/lib/data/settings";
import { SUBJECT_SHORT, type AnySubjectCode, type SkdCode } from "@/config/categories";
import { stableOrder } from "@/lib/exam/order";
import { evaluate } from "@/lib/exam/scoring";
import {
  examAnswers,
  examCategories,
  examPackageQuestions,
  examPackages,
  examResults,
  examSessions,
  questionOptions,
  questions,
  subjects,
} from "@/db/schema";

/** Toleransi (detik) untuk jawaban yang sedang dikirim saat waktu habis. */
const GRACE_SECONDS = 5;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type StartResult = { ok: true; sessionId: string } | { ok: false; message: string };

/**
 * Mulai ujian untuk paket, atau lanjutkan sesi yang masih berjalan.
 * Batas waktu dihitung di server saat sesi dibuat dan tidak bisa diubah klien.
 */
export async function startOrResumeSession(userId: string, slug: string): Promise<StartResult> {
  const [pkg] = await db.select().from(examPackages).where(and(eq(examPackages.slug, slug), eq(examPackages.isActive, true))).limit(1);
  if (!pkg) return { ok: false, message: "Paket tidak ditemukan atau sedang tidak aktif." };

  const running = await db
    .select()
    .from(examSessions)
    .where(and(eq(examSessions.userId, userId), eq(examSessions.packageId, pkg.id), eq(examSessions.status, "berlangsung")));
  for (const s of running) {
    if (s.expiresAt.getTime() > Date.now()) return { ok: true, sessionId: s.id };
    await finalizeSession(s.id, userId, "waktu_habis"); // sesi lama sudah lewat waktu
  }

  // Paket berlevel/Mini Tryout hanya boleh dimulai bila soal bertingkat sama mencukupi.
  const ready = await packageReadiness(pkg);
  if (!ready.ok) return { ok: false, message: `Paket ini belum tersedia. ${ready.message}` };

  let ids: string[];
  if (pkg.mode === "mini" && pkg.composition) {
    // Mini Tryout: soal dipilih acak dari kolam soal aktif pada level terpilih (atau semua level bila paket campuran), sesuai komposisi kategori.
    ids = [];
    for (const [code, n] of Object.entries(pkg.composition)) {
      const picked = await db
        .select({ id: questions.id })
        .from(questions)
        .innerJoin(subjects, eq(subjects.id, questions.subjectId))
        .where(and(eq(subjects.code, code as never), eq(questions.isActive, true), pkg.examLevel ? eq(questions.examLevel, pkg.examLevel) : undefined))
        .orderBy(sql`random()`)
        .limit(n);
      ids.push(...picked.map((r) => r.id));
    }
  } else {
    const rows = await db
      .select({ id: questions.id })
      .from(examPackageQuestions)
      .innerJoin(questions, eq(questions.id, examPackageQuestions.questionId))
      .where(and(eq(examPackageQuestions.packageId, pkg.id), eq(questions.isActive, true)))
      .orderBy(asc(examPackageQuestions.position));
    ids = rows.map((r) => r.id);
  }
  if (ids.length === 0) return { ok: false, message: "Paket ini belum memiliki soal aktif." };

  const order = pkg.mode === "mini" || pkg.shuffleQuestions ? shuffle(ids) : ids;
  const [created] = await db
    .insert(examSessions)
    .values({
      userId,
      packageId: pkg.id,
      examLevel: pkg.examLevel,
      examMode: pkg.mode,
      questionOrder: order,
      expiresAt: sql`now() + make_interval(mins => ${pkg.durationMinutes})`,
    })
    .returning({ id: examSessions.id });
  return { ok: true, sessionId: created.id };
}

/** Sesi milik user yang sedang berjalan untuk sebuah paket (untuk tombol "Lanjutkan"). */
export async function findRunningSessionId(userId: string, packageId: string) {
  const [s] = await db
    .select({ id: examSessions.id })
    .from(examSessions)
    .where(
      and(
        eq(examSessions.userId, userId),
        eq(examSessions.packageId, packageId),
        eq(examSessions.status, "berlangsung"),
        sql`${examSessions.expiresAt} > now()`,
      ),
    )
    .limit(1);
  return s?.id ?? null;
}

export interface ExamPayload {
  sessionId: string;
  packageName: string;
  participantName: string;
  categoryCode: "SKD" | "SKB";
  /** Level dan mode yang dipilih saat sesi dimulai (tidak dapat diubah selama ujian). */
  examLevel: "easy" | "normal" | "master" | null;
  mode: "full" | "latihan" | "mini";
  /** Waktu server saat payload dibuat dan batas akhir (ms epoch) untuk timer di klien. */
  serverNow: number;
  expiresAt: number;
  questions: {
    id: string;
    subject: AnySubjectCode;
    /** Nama subtes/kelompok kompetensi untuk label di ruang ujian. */
    subjectLabel: string;
    body: string;
    imageId: string | null;
    /** Hanya id, label tampilan, dan teks. Kunci jawaban, bobot, dan pembahasan TIDAK ikut dikirim. */
    options: { id: string; body: string }[];
  }[];
  answers: Record<string, { optionId: string | null; doubtful: boolean }>;
}

export type LoadResult = { state: "ok"; payload: ExamPayload } | { state: "finished"; sessionId: string } | { state: "missing" };

/** Muat sesi ujian milik user. Bila waktu sudah habis, sesi langsung diselesaikan. */
export async function loadExam(sessionId: string, userId: string, participantName = "Peserta"): Promise<LoadResult> {
  const [s] = await db
    .select()
    .from(examSessions)
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!s) return { state: "missing" };
  if (s.status !== "berlangsung") return { state: "finished", sessionId };
  if (s.expiresAt.getTime() <= Date.now()) {
    await finalizeSession(sessionId, userId, "waktu_habis");
    return { state: "finished", sessionId };
  }

  const [pkg] = await db
    .select({ name: examPackages.name, shuffleOptions: examPackages.shuffleOptions, category: examCategories.code })
    .from(examPackages)
    .innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId))
    .where(eq(examPackages.id, s.packageId))
    .limit(1);
  const ids = s.questionOrder;

  const qRows = await db
    .select({ id: questions.id, body: questions.body, imageId: questions.imageId, subject: subjects.code })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(inArray(questions.id, ids));
  // Hanya kolom aman: tanpa is_correct, weight, maupun reason.
  const oRows = await db
    .select({ id: questionOptions.id, questionId: questionOptions.questionId, label: questionOptions.label, body: questionOptions.body })
    .from(questionOptions)
    .where(inArray(questionOptions.questionId, ids))
    .orderBy(asc(questionOptions.label));

  const qMap = new Map(qRows.map((q) => [q.id, q]));
  const list: ExamPayload["questions"] = [];
  for (const id of ids) {
    const q = qMap.get(id);
    if (!q) continue;
    let opts = oRows.filter((o) => o.questionId === id);
    if (pkg?.shuffleOptions) opts = stableOrder(opts, s.id);
    list.push({ id, subject: q.subject, subjectLabel: SUBJECT_SHORT[q.subject], body: q.body, imageId: q.imageId, options: opts.map((o) => ({ id: o.id, body: o.body })) });
  }

  const aRows = await db.select().from(examAnswers).where(eq(examAnswers.sessionId, sessionId));
  const answers: ExamPayload["answers"] = {};
  for (const a of aRows) answers[a.questionId] = { optionId: a.optionId, doubtful: a.isDoubtful };

  return {
    state: "ok",
    payload: { sessionId, packageName: pkg?.name ?? "Simulasi", participantName, categoryCode: pkg?.category === "SKB" ? "SKB" : "SKD", examLevel: s.examLevel, mode: s.examMode, serverNow: Date.now(), expiresAt: s.expiresAt.getTime(), questions: list, answers },
  };
}

export type SaveResult = { ok: true } | { ok: false; code: "expired" | "invalid" | "error" };

/** Simpan satu jawaban (autosave). Semua pemeriksaan dilakukan di server. */
export async function saveAnswer(
  sessionId: string,
  userId: string,
  questionId: string,
  optionId: string | null,
  doubtful: boolean,
): Promise<SaveResult> {
  const [s] = await db
    .select({ status: examSessions.status, expiresAt: examSessions.expiresAt, order: examSessions.questionOrder })
    .from(examSessions)
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!s) return { ok: false, code: "invalid" };
  if (s.status !== "berlangsung" || s.expiresAt.getTime() + GRACE_SECONDS * 1000 < Date.now()) return { ok: false, code: "expired" };
  if (!s.order.includes(questionId)) return { ok: false, code: "invalid" };

  if (optionId) {
    const [o] = await db
      .select({ id: questionOptions.id })
      .from(questionOptions)
      .where(and(eq(questionOptions.id, optionId), eq(questionOptions.questionId, questionId)))
      .limit(1);
    if (!o) return { ok: false, code: "invalid" };
  }

  await db
    .insert(examAnswers)
    .values({ sessionId, questionId, optionId, isDoubtful: doubtful })
    .onConflictDoUpdate({
      target: [examAnswers.sessionId, examAnswers.questionId],
      set: { optionId, isDoubtful: doubtful, answeredAt: sql`now()` },
    });
  return { ok: true };
}

/**
 * Selesaikan sesi dan hitung nilai. Aman dipanggil berulang: hanya pemanggil pertama
 * yang berhasil mengubah status "berlangsung" (update bersyarat), sisanya tidak berefek.
 */
export async function finalizeSession(sessionId: string, userId: string, reason: "selesai" | "waktu_habis") {
  await db.transaction(async (tx) => {
    const [s] = await tx
      .update(examSessions)
      .set({
        status: reason,
        finishedAt: sql`least(now(), ${examSessions.expiresAt})`,
      })
      .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId), eq(examSessions.status, "berlangsung")))
      .returning();
    if (!s) return; // sudah diselesaikan sebelumnya

    const rows = await tx
      .select({
        questionId: examAnswers.questionId,
        weight: questionOptions.weight,
        isCorrect: questionOptions.isCorrect,
        subject: subjects.code,
      })
      .from(examAnswers)
      .innerJoin(questionOptions, eq(questionOptions.id, examAnswers.optionId))
      .innerJoin(questions, eq(questions.id, examAnswers.questionId))
      .innerJoin(subjects, eq(subjects.id, questions.subjectId))
      .where(eq(examAnswers.sessionId, sessionId));

    const [cat] = await tx
      .select({ code: examCategories.code, scoring: examCategories.scoring })
      .from(examPackages)
      .innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId))
      .where(eq(examPackages.id, s.packageId))
      .limit(1);
    const finished = s.finishedAt ?? new Date();
    const durationSeconds = Math.max(0, Math.round((finished.getTime() - s.startedAt.getTime()) / 1000));

    if (cat?.code === "SKB") {
      // SKB: nilai dari aturan kategori (benar/salah/kosong) yang dapat diubah admin, tanpa memengaruhi SKD.
      const { correctPoint, wrongPoint, blankPoint } = cat.scoring;
      const correct = rows.filter((r) => r.isCorrect).length;
      const wrong = rows.length - correct;
      const blank = s.questionOrder.length - rows.length;
      await tx
        .insert(examResults)
        .values({
          sessionId,
          userId,
          packageId: s.packageId,
          totalScore: correct * correctPoint + wrong * wrongPoint + blank * blankPoint,
          maxScore: s.questionOrder.length * correctPoint,
          correctCount: correct,
          wrongCount: wrong,
          blankCount: blank,
          isPassed: null,
          durationSeconds,
        })
        .onConflictDoNothing({ target: examResults.sessionId });
      return;
    }

    const score: Record<SkdCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    let correct = 0;
    let wrong = 0;
    for (const r of rows) {
      if (r.subject !== "TWK" && r.subject !== "TIU" && r.subject !== "TKP") continue;
      score[r.subject] += r.weight;
      if (r.subject !== "TKP") {
        if (r.isCorrect) correct++;
        else wrong++;
      }
    }
    const blank = s.questionOrder.length - rows.length;

    // Status ambang batas dari pengaturan admin; hanya berlaku untuk paket yang memuat TWK, TIU, dan TKP.
    const counts: Record<SkdCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    const subj = await tx
      .select({ code: subjects.code, n: sql<number>`count(*)::int` })
      .from(questions)
      .innerJoin(subjects, eq(subjects.id, questions.subjectId))
      .where(inArray(questions.id, s.questionOrder))
      .groupBy(subjects.code);
    for (const x of subj) if (x.code === "TWK" || x.code === "TIU" || x.code === "TKP") counts[x.code] = x.n;
    const evaluation = evaluate(score, counts, await getPassingGrade());

    await tx
      .insert(examResults)
      .values({
        sessionId,
        userId,
        packageId: s.packageId,
        scoreTwk: score.TWK,
        scoreTiu: score.TIU,
        scoreTkp: score.TKP,
        totalScore: score.TWK + score.TIU + score.TKP,
        correctCount: correct,
        wrongCount: wrong,
        blankCount: blank,
        isPassed: s.examMode === "mini" ? null : evaluation.passed,
        maxScore: (counts.TWK + counts.TIU + counts.TKP) * 5,
        durationSeconds,
      })
      .onConflictDoNothing({ target: examResults.sessionId });
  });
}

/** Dipanggil saat peserta menekan "Selesai" atau timer klien habis. Status ditentukan oleh jam server. */
export async function finishSession(sessionId: string, userId: string) {
  const [s] = await db
    .select({ expiresAt: examSessions.expiresAt })
    .from(examSessions)
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, userId)))
    .limit(1);
  if (!s) return false;
  await finalizeSession(sessionId, userId, s.expiresAt.getTime() <= Date.now() ? "waktu_habis" : "selesai");
  return true;
}
