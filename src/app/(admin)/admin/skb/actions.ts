"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { SKB_CATEGORY_ID, examCategories } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

export interface SkbSettingsState {
  status: "idle" | "ok" | "error";
  message?: string;
}

const num = z.coerce.number().int().min(-100).max(100);
const schema = z.object({ correctPoint: num, wrongPoint: num, blankPoint: num });

/** Ubah bobot nilai SKB. Hanya mengubah kategori SKB; konfigurasi SKD tidak tersentuh. */
export async function saveSkbScoringAction(_prev: SkbSettingsState, formData: FormData): Promise<SkbSettingsState> {
  await requireAdmin("/admin/skb");
  const parsed = schema.safeParse({
    correctPoint: formData.get("correctPoint"),
    wrongPoint: formData.get("wrongPoint"),
    blankPoint: formData.get("blankPoint"),
  });
  if (!parsed.success) return { status: "error", message: "Isi ketiga bobot dengan bilangan bulat antara -100 dan 100." };
  if (parsed.data.correctPoint <= 0) return { status: "error", message: "Bobot jawaban benar harus lebih besar dari 0." };
  await db.update(examCategories).set({ scoring: parsed.data }).where(eq(examCategories.id, SKB_CATEGORY_ID));
  revalidatePath("/admin/skb");
  return { status: "ok", message: "Bobot nilai SKB disimpan. Berlaku untuk ujian yang diselesaikan setelah ini." };
}
