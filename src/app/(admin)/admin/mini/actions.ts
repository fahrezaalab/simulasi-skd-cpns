"use server";

import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { examPackages, systemSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { EXAM_LEVELS, MINI_KINDS } from "@/config/levels";
import { miniTotal, validateMiniInput } from "@/config/mini-config";
import { getMiniOverrides } from "@/lib/data/mini-config";
import { poolCounts } from "@/lib/data/readiness";

/** Simpan jumlah soal per kategori dan durasi satu jenis Mini Tryout, lalu terapkan ke ketiga level. */
export async function saveMiniKindAction(formData: FormData) {
  const admin = await requireAdmin("/admin/mini");
  const slug = String(formData.get("kind") ?? "");
  const kind = MINI_KINDS.find((k) => k.slug === slug);
  if (!kind) redirect("/admin/mini?status=galat&pesan=" + encodeURIComponent("Jenis Mini Tryout tidak dikenal."));

  const minutes = Number(formData.get("minutes"));
  const composition: Record<string, number> = {};
  for (const code of Object.keys(kind.composition)) composition[code] = Number(formData.get(`n_${code}`));
  const err = validateMiniInput(kind, minutes, composition);
  if (err) redirect(`/admin/mini?status=galat&kind=${slug}&pesan=${encodeURIComponent(err)}`);

  const overrides = await getMiniOverrides();
  const value = { ...overrides, [slug]: { minutes, composition } };
  await db
    .insert(systemSettings)
    .values({ key: "mini_config", value, description: "Pengaturan Mini Tryout per jenis (jumlah soal per kategori dan durasi)", updatedBy: admin.id })
    .onConflictDoUpdate({ target: systemSettings.key, set: { value, updatedBy: admin.id, updatedAt: new Date() } });

  const total = miniTotal(composition);
  const lacking: string[] = [];
  for (const level of EXAM_LEVELS) {
    const pool = await poolCounts(level);
    const short = Object.entries(composition).filter(([c, n]) => (pool[c] ?? 0) < n);
    const ready = short.length === 0;
    if (!ready) lacking.push(`${level.toUpperCase()} (${short.map(([c, n]) => `${c} ${pool[c] ?? 0}/${n}`).join(", ")})`);
    await db
      .update(examPackages)
      .set({ composition, durationMinutes: minutes, description: `${total} soal, ${minutes} menit. Soal dipilih acak dari bank soal level yang sama.`, isActive: ready, updatedAt: new Date() })
      .where(and(eq(examPackages.slug, `mini-${slug}-${level}`), eq(examPackages.mode, "mini")));
  }
  revalidatePath("/admin/mini");
  revalidatePath("/mini");
  const note = lacking.length ? ` Level berikut dinonaktifkan karena soal belum cukup: ${lacking.join("; ")}.` : "";
  redirect(`/admin/mini?status=ok&kind=${slug}&pesan=${encodeURIComponent(`${kind.name} disimpan: ${total} soal, ${minutes} menit.${note}`)}`);
}

/** Kembalikan satu jenis Mini Tryout ke pengaturan bawaan. */
export async function resetMiniKindAction(formData: FormData) {
  const admin = await requireAdmin("/admin/mini");
  const slug = String(formData.get("kind") ?? "");
  const kind = MINI_KINDS.find((k) => k.slug === slug);
  if (!kind) redirect("/admin/mini?status=galat");
  const overrides = await getMiniOverrides();
  delete overrides[slug];
  await db
    .insert(systemSettings)
    .values({ key: "mini_config", value: overrides, updatedBy: admin.id })
    .onConflictDoUpdate({ target: systemSettings.key, set: { value: overrides, updatedBy: admin.id, updatedAt: new Date() } });
  const total = miniTotal(kind.composition);
  for (const level of EXAM_LEVELS) {
    const pool = await poolCounts(level);
    const ready = Object.entries(kind.composition).every(([c, n]) => (pool[c] ?? 0) >= n);
    await db
      .update(examPackages)
      .set({ composition: kind.composition, durationMinutes: 12, description: `${total} soal, 12 menit. Soal dipilih acak dari bank soal level yang sama.`, isActive: ready, updatedAt: new Date() })
      .where(and(eq(examPackages.slug, `mini-${slug}-${level}`), eq(examPackages.mode, "mini")));
  }
  revalidatePath("/admin/mini");
  revalidatePath("/mini");
  redirect(`/admin/mini?status=ok&kind=${slug}&pesan=${encodeURIComponent(`${kind.name} dikembalikan ke bawaan.`)}`);
}
