import "server-only";
import { and, ne, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { examCategories, examPackageQuestions, examPackages, questions, subjects } from "@/db/schema";
import type { AnySubjectCode, CategoryCode, JobLevel } from "@/config/categories";

export interface PackageRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  kind: "full" | "twk" | "tiu" | "tkp" | "tingkat_kesulitan" | "lainnya" | "skb_full" | "skb_latihan" | "mini_skd" | "mini_skb";
  categoryCode: CategoryCode;
  level: JobLevel | null;
  difficulty: "mudah" | "sedang" | "sulit" | null;
  examLevel: "easy" | "normal" | "master" | null;
  mode: "full" | "latihan" | "mini";
  composition: Record<string, number> | null;
  durationMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  isActive: boolean;
  /** Jumlah soal aktif per kategori (yang benar-benar akan muncul saat ujian). */
  counts: Partial<Record<AnySubjectCode, number>>;
  /** Total soal di paket, termasuk yang nonaktif. */
  totalAssigned: number;
}

/** Total soal aktif dalam paket. */
export const activeTotal = (p: Pick<PackageRow, "counts">) => Object.values(p.counts).reduce((a, b) => a + (b ?? 0), 0);

async function withCounts(rows: Omit<PackageRow, "counts" | "totalAssigned">[]): Promise<PackageRow[]> {
  if (rows.length === 0) return [];
  const agg = await db
    .select({
      packageId: examPackageQuestions.packageId,
      subject: subjects.code,
      active: sql<number>`count(*) filter (where ${questions.isActive})::int`,
      total: sql<number>`count(*)::int`,
    })
    .from(examPackageQuestions)
    .innerJoin(questions, eq(questions.id, examPackageQuestions.questionId))
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .groupBy(examPackageQuestions.packageId, subjects.code);

  const map = new Map<string, { counts: PackageRow["counts"]; total: number }>();
  for (const a of agg) {
    const cur = map.get(a.packageId) ?? { counts: {} as PackageRow["counts"], total: 0 };
    cur.counts[a.subject] = a.active;
    cur.total += a.total;
    map.set(a.packageId, cur);
  }
  return rows.map((r) => {
    const m = map.get(r.id);
    // Mini Tryout: soal dipilih acak saat dimulai, jadi jumlahnya mengikuti komposisi paket.
    const counts = r.mode === "mini" && r.composition ? (r.composition as PackageRow["counts"]) : (m?.counts ?? {});
    return { ...r, counts, totalAssigned: m?.total ?? 0 };
  });
}

const packageColumns = {
  id: examPackages.id,
  slug: examPackages.slug,
  name: examPackages.name,
  description: examPackages.description,
  kind: examPackages.kind,
  categoryCode: sql<CategoryCode>`${examCategories.code}`,
  level: examPackages.level,
  difficulty: examPackages.difficulty,
  examLevel: examPackages.examLevel,
  mode: examPackages.mode,
  composition: examPackages.composition,
  durationMinutes: examPackages.durationMinutes,
  shuffleQuestions: examPackages.shuffleQuestions,
  shuffleOptions: examPackages.shuffleOptions,
  isActive: examPackages.isActive,
};

const kindOrder = sql`case ${examPackages.kind} when 'full' then 0 when 'twk' then 1 when 'tiu' then 2 when 'tkp' then 3 else 4 end`;

/** Daftar paket. Peserta hanya melihat yang aktif; admin melihat semuanya. */
/** includeMini: Mini Tryout punya halaman sendiri; daftar publik tidak memuatnya. */
export async function listPackages(opts: { onlyActive: boolean; category?: CategoryCode; includeMini?: boolean; mode?: "full" | "latihan" | "mini" }) {
  const rows = await db
    .select(packageColumns)
    .from(examPackages)
    .innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId))
    .where(
      and(
        opts.onlyActive ? eq(examPackages.isActive, true) : undefined,
        opts.category ? eq(examCategories.code, opts.category) : undefined,
        opts.mode ? eq(examPackages.mode, opts.mode) : opts.includeMini ? undefined : ne(examPackages.mode, "mini"),
      ),
    )
    .orderBy(kindOrder, asc(examPackages.name));
  return withCounts(rows);
}

export async function getPackageBySlug(slug: string, opts: { onlyActive: boolean }) {
  const rows = await db
    .select(packageColumns)
    .from(examPackages)
    .innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId))
    .where(and(eq(examPackages.slug, slug), opts.onlyActive ? eq(examPackages.isActive, true) : undefined))
    .limit(1);
  return (await withCounts(rows))[0] ?? null;
}

export async function getPackageForEdit(id: string) {
  const rows = await db.select(packageColumns).from(examPackages).innerJoin(examCategories, eq(examCategories.id, examPackages.categoryId)).where(eq(examPackages.id, id)).limit(1);
  if (rows.length === 0) return null;
  const selected = await db
    .select({ questionId: examPackageQuestions.questionId })
    .from(examPackageQuestions)
    .where(eq(examPackageQuestions.packageId, id))
    .orderBy(asc(examPackageQuestions.position));
  return { ...rows[0], questionIds: selected.map((s) => s.questionId) };
}

export interface SelectableQuestion {
  id: string;
  subject: AnySubjectCode;
  body: string;
  difficulty: "mudah" | "sedang" | "sulit";
  examLevel: "easy" | "normal" | "master";
  isActive: boolean;
}

/** Seluruh soal di bank untuk dipilih ke dalam paket (urut kategori lalu kode soal). */
export async function listSelectableQuestions(): Promise<SelectableQuestion[]> {
  const rows = await db
    .select({
      id: questions.id,
      subject: subjects.code,
      body: sql<string>`left(${questions.body}, 140)`,
      difficulty: questions.difficulty,
      examLevel: questions.examLevel,
      isActive: questions.isActive,
    })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .orderBy(asc(subjects.sortOrder), asc(questions.seedKey), asc(questions.createdAt));
  return rows;
}
