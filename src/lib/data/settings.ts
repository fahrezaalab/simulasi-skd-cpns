import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { systemSettings } from "@/db/schema";
import type { PassingGrade } from "@/lib/exam/scoring";

/** Nilai awal hanya contoh; ambang CPNS 2027 belum ditetapkan dan admin yang mengaturnya. */
const FALLBACK: PassingGrade = { TWK: 65, TIU: 80, TKP: 166 };

export async function getPassingGrade(): Promise<PassingGrade> {
  const [row] = await db.select({ value: systemSettings.value }).from(systemSettings).where(eq(systemSettings.key, "passing_grade")).limit(1);
  const v = (row?.value ?? {}) as Partial<Record<keyof PassingGrade, unknown>>;
  const num = (x: unknown, d: number) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : d);
  return {
    TWK: num(v.TWK, FALLBACK.TWK),
    TIU: num(v.TIU, FALLBACK.TIU),
    TKP: num(v.TKP, FALLBACK.TKP),
    note: typeof v.note === "string" ? v.note : undefined,
  };
}
