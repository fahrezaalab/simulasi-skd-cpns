import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { examPackageQuestions, examPackages, questions, subjects } from "@/db/schema";

export interface Readiness {
  ok: boolean;
  /** Per kode subtes: dibutuhkan dan tersedia. Kosong untuk paket lama tanpa komposisi. */
  rows: { code: string; need: number; have: number }[];
  message: string | null;
}

type PkgLike = { id: string; mode: "full" | "latihan" | "mini"; examLevel: "easy" | "normal" | "master" | null; composition: Record<string, number> | null };

/** Jumlah soal aktif per kode subtes pada satu level (kolam soal untuk Mini Tryout). */
export async function poolCounts(level: PkgLike["examLevel"]) {
  const rows = await db
    .select({ code: subjects.code, n: sql<number>`count(*)::int` })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(and(eq(questions.isActive, true), level ? eq(questions.examLevel, level) : undefined))
    .groupBy(subjects.code);
  return Object.fromEntries(rows.map((r) => [r.code, r.n])) as Record<string, number>;
}

/**
 * Apakah paket boleh diaktifkan/dimulai? Paket berlevel dengan komposisi hanya siap bila soal aktif
 * yang bertingkat sama mencukupi. Paket lama tanpa komposisi dianggap siap bila punya soal.
 */
export async function packageReadiness(pkg: PkgLike): Promise<Readiness> {
  // Paket tanpa komposisi, atau paket berlevel non-mini tanpa level, dianggap siap. Mini tanpa level = campuran semua level.
  if (!pkg.composition || (!pkg.examLevel && pkg.mode !== "mini")) return { ok: true, rows: [], message: null };
  const need = pkg.composition;
  let have: Record<string, number>;
  if (pkg.mode === "mini") {
    have = await poolCounts(pkg.examLevel);
  } else {
    const r = await db
      .select({ code: subjects.code, n: sql<number>`count(*)::int` })
      .from(examPackageQuestions)
      .innerJoin(questions, eq(questions.id, examPackageQuestions.questionId))
      .innerJoin(subjects, eq(subjects.id, questions.subjectId))
      .where(and(eq(examPackageQuestions.packageId, pkg.id), eq(questions.isActive, true), eq(questions.examLevel, pkg.examLevel!)))
      .groupBy(subjects.code);
    have = Object.fromEntries(r.map((x) => [x.code, x.n]));
  }
  const rows = Object.entries(need).map(([code, n]) => ({ code, need: n, have: have[code] ?? 0 }));
  const short = rows.filter((r) => r.have < r.need);
  return {
    ok: short.length === 0,
    rows,
    message: short.length ? `Soal belum cukup: ${short.map((r) => `${r.code} ${r.have}/${r.need}`).join(", ")}.` : null,
  };
}

export async function readinessById(packageId: string) {
  const [p] = await db
    .select({ id: examPackages.id, mode: examPackages.mode, examLevel: examPackages.examLevel, composition: examPackages.composition })
    .from(examPackages)
    .where(eq(examPackages.id, packageId))
    .limit(1);
  return p ? packageReadiness(p) : null;
}

