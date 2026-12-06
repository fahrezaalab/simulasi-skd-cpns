"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { systemSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

export interface PassingGradeState {
  status: "idle" | "ok" | "error";
  message?: string;
}

const schema = z.object({
  TWK: z.coerce.number().int().min(0).max(150),
  TIU: z.coerce.number().int().min(0).max(175),
  TKP: z.coerce.number().int().min(0).max(225),
  note: z.string().trim().max(500).optional(),
});

/** Ubah ambang batas SKD. Nilai ini bukan ketetapan resmi BKN; admin yang menentukannya. */
export async function savePassingGradeAction(_prev: PassingGradeState, formData: FormData): Promise<PassingGradeState> {
  const admin = await requireAdmin("/admin/pengaturan");
  const parsed = schema.safeParse({ TWK: formData.get("TWK"), TIU: formData.get("TIU"), TKP: formData.get("TKP"), note: formData.get("note") || undefined });
  if (!parsed.success) return { status: "error", message: "Nilai tidak valid. TWK 0-150, TIU 0-175, TKP 0-225 (bilangan bulat)." };
  const value = { ...parsed.data, note: parsed.data.note ?? "Ambang batas diatur admin dan bukan ketetapan resmi BKN." };
  await db
    .insert(systemSettings)
    .values({ key: "passing_grade", value, description: "Nilai ambang batas per subtes (dapat dikonfigurasi admin)", updatedBy: admin.id })
    .onConflictDoUpdate({ target: systemSettings.key, set: { value, updatedBy: admin.id, updatedAt: new Date() } });
  revalidatePath("/admin/pengaturan");
  return { status: "ok", message: "Ambang batas disimpan. Hasil ujian yang sudah selesai tidak berubah." };
}

const contactSchema = z.object({ text: z.string().trim().max(300) });

/** Teks kontak admin yang tampil di halaman Lupa Password (mis. email atau WhatsApp). */
export async function saveAdminContactAction(_prev: PassingGradeState, formData: FormData): Promise<PassingGradeState> {
  const admin = await requireAdmin("/admin/pengaturan");
  const parsed = contactSchema.safeParse({ text: formData.get("text") ?? "" });
  if (!parsed.success) return { status: "error", message: "Teks kontak maksimal 300 karakter." };
  const value = { text: parsed.data.text };
  await db
    .insert(systemSettings)
    .values({ key: "admin_contact", value, description: "Kontak admin untuk bantuan lupa password", updatedBy: admin.id })
    .onConflictDoUpdate({ target: systemSettings.key, set: { value, updatedBy: admin.id, updatedAt: new Date() } });
  revalidatePath("/admin/pengaturan");
  revalidatePath("/lupa-password");
  return { status: "ok", message: "Kontak admin disimpan." };
}
