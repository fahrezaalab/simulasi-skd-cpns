import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { systemSettings } from "@/db/schema";
import { MINI_KINDS, MINI_MINUTES, type MiniKind } from "@/config/levels";
import { parseMiniOverrides, type MiniOverride } from "@/config/mini-config";

export interface ResolvedMiniKind extends MiniKind {
  minutes: number;
  isCustom: boolean;
}

export async function getMiniOverrides(): Promise<Record<string, MiniOverride>> {
  const [row] = await db.select({ value: systemSettings.value }).from(systemSettings).where(eq(systemSettings.key, "mini_config")).limit(1);
  return parseMiniOverrides(row?.value, MINI_KINDS);
}

/** Jenis Mini Tryout beserta pengaturan admin (bila ada) atau nilai bawaan. */
export async function getMiniKinds(): Promise<ResolvedMiniKind[]> {
  const o = await getMiniOverrides();
  return MINI_KINDS.map((k) => ({ ...k, composition: o[k.slug]?.composition ?? k.composition, minutes: o[k.slug]?.minutes ?? MINI_MINUTES, isCustom: Boolean(o[k.slug]) }));
}
