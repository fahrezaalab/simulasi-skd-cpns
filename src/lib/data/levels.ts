import "server-only";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { examPackages } from "@/db/schema";
import { EXAM_LEVELS, MINI_KINDS, type ExamLevel } from "@/config/levels";
import { packageReadiness, poolCounts } from "@/lib/data/readiness";

export interface LevelPackage {
  level: ExamLevel;
  slug: string;
  name: string;
  durationMinutes: number;
  active: boolean;
  /** Pesan kekurangan soal bila paket belum bisa dipakai. */
  shortage: string | null;
}

/** Tiga Full Test berlevel untuk satu jenis ujian, termasuk yang belum aktif (dengan alasannya). */
export async function getLevelPackages(exam: "SKD" | "SKB"): Promise<LevelPackage[]> {
  const slugs = EXAM_LEVELS.map((l) => `${exam.toLowerCase()}-full-${l}`);
  const rows = await db.select().from(examPackages).where(inArray(examPackages.slug, slugs));
  const out: LevelPackage[] = [];
  for (const level of EXAM_LEVELS) {
    const p = rows.find((r) => r.slug === `${exam.toLowerCase()}-full-${level}`);
    if (!p) continue;
    const ready = await packageReadiness(p);
    out.push({ level, slug: p.slug, name: p.name, durationMinutes: p.durationMinutes, active: p.isActive && ready.ok, shortage: ready.ok ? null : ready.message });
  }
  return out;
}

export interface MiniOption {
  slug: string;
  kindSlug: string;
  name: string;
  exam: "SKD" | "SKB";
  level: ExamLevel;
  active: boolean;
  shortage: string | null;
  composition: Record<string, number>;
  questions: number;
  minutes: number;
}

/** Semua pilihan Mini Tryout (kategori x level) beserta ketersediaan soalnya. */
export async function getMiniOptions(): Promise<MiniOption[]> {
  const rows = await db.select().from(examPackages).where(eq(examPackages.mode, "mini"));
  const pools: Record<ExamLevel, Record<string, number>> = { easy: await poolCounts("easy"), normal: await poolCounts("normal"), master: await poolCounts("master") };
  const out: MiniOption[] = [];
  for (const mk of MINI_KINDS) {
    for (const level of EXAM_LEVELS) {
      const slug = `mini-${mk.slug}-${level}`;
      const p = rows.find((r) => r.slug === slug);
      const comp = (p?.composition as Record<string, number> | null) ?? mk.composition;
      const short = Object.entries(comp).filter(([c, n]) => (pools[level][c] ?? 0) < n);
      const ok = short.length === 0;
      out.push({
        slug,
        kindSlug: mk.slug,
        name: mk.name,
        exam: mk.exam,
        level,
        active: Boolean(p?.isActive) && ok,
        composition: comp,
        questions: Object.values(comp).reduce((a, b) => a + b, 0),
        minutes: p?.durationMinutes ?? 12,
        shortage: ok ? null : `Soal belum cukup: ${short.map(([c, n]) => `${c} ${pools[level][c] ?? 0}/${n}`).join(", ")}`,
      });
    }
  }
  return out;
}
