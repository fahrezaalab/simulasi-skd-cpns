"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { SKB_CATEGORY_ID, SKD_CATEGORY_ID, examPackageQuestions, examPackages, questions, subjects } from "@/db/schema";
import { FULL_COMPOSITION } from "@/config/levels";
import { requireAdmin } from "@/lib/auth/session";
import { readinessById } from "@/lib/data/readiness";
import {
  formToPackageValues,
  packageErrors,
  packageSchema,
  valuesToPackageInput,
  type PackageFormValues,
} from "@/lib/validation/package";

export interface PackageFormState {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: PackageFormValues;
}

const pgCode = (e: unknown) => (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;

/** Tambah atau ubah paket beserta daftar soalnya. Hanya admin; validasi diulang di server. */
export async function savePackageAction(_prev: PackageFormState, formData: FormData): Promise<PackageFormState> {
  await requireAdmin("/admin/paket");
  const id = typeof formData.get("id") === "string" ? (formData.get("id") as string) : "";
  const values = formToPackageValues(formData);

  const parsed = packageSchema.safeParse(valuesToPackageInput(values));
  if (!parsed.success) return { status: "error", fieldErrors: packageErrors(parsed.error), values };
  const d = parsed.data;
  const questionIds = [...new Set(d.questionIds)];

  // Semua soal harus ada di bank soal dan berasal dari kategori yang sama dengan paket (SKD tidak bercampur SKB).
  const categoryId = d.category === "SKB" ? SKB_CATEGORY_ID : SKD_CATEGORY_ID;
  const found = await db
    .select({ id: questions.id, categoryId: subjects.categoryId, examLevel: questions.examLevel, code: subjects.code })
    .from(questions)
    .innerJoin(subjects, eq(subjects.id, questions.subjectId))
    .where(inArray(questions.id, questionIds));
  if (found.length !== questionIds.length) {
    return { status: "error", fieldErrors: { questionIds: "Ada soal yang tidak ditemukan di bank soal. Muat ulang halaman lalu pilih lagi." }, values };
  }
  if (found.some((f) => f.categoryId !== categoryId)) {
    return { status: "error", fieldErrors: { questionIds: `Paket ${d.category} hanya boleh berisi soal ${d.category}.` }, values };
  }

  // Paket berlevel tidak boleh mencampur level soal (SKD + EASY hanya berisi soal SKD level EASY).
  const level = (d.examLevel || null) as "easy" | "normal" | "master" | null;
  if (level && found.some((f) => f.examLevel !== level)) {
    const n = found.filter((f) => f.examLevel !== level).length;
    return { status: "error", fieldErrors: { questionIds: `${n} soal bukan level ${level.toUpperCase()}. Paket berlevel hanya boleh berisi soal dengan level yang sama.` }, values };
  }
  const isFull = d.kind === "full" || d.kind === "skb_full";
  const composition = level && isFull ? { ...FULL_COMPOSITION[d.category] } : null;
  const base = {
    examLevel: level,
    mode: (isFull || d.kind === "tingkat_kesulitan" || d.kind === "lainnya" ? "full" : "latihan") as "full" | "latihan",
    composition,
    slug: d.slug,
    name: d.name,
    description: d.description || null,
    kind: d.kind,
    categoryId,
    level: (d.level || null) as "ahli_pertama" | "ahli_muda" | "ahli_madya" | "ahli_utama" | null,
    difficulty: d.difficulty || null,
    durationMinutes: d.durationMinutes,
    shuffleQuestions: d.shuffleQuestions,
    shuffleOptions: d.shuffleOptions,
    isActive: d.isActive,
  };

  let activate = d.isActive;
  let notice = "tersimpan";
  try {
    await db.transaction(async (tx) => {
      let packageId = id;
      if (id) {
        const updated = await tx.update(examPackages).set(base).where(eq(examPackages.id, id)).returning({ id: examPackages.id });
        if (updated.length === 0) throw new Error("NOT_FOUND");
        await tx.delete(examPackageQuestions).where(eq(examPackageQuestions.packageId, id));
      } else {
        const [row] = await tx.insert(examPackages).values(base).returning({ id: examPackages.id });
        packageId = row.id;
      }
      await tx.insert(examPackageQuestions).values(questionIds.map((questionId, i) => ({ packageId, questionId, position: i + 1 })));
      if (activate && composition) {
        // Paket Full Test berlevel hanya boleh aktif bila komposisi standar terpenuhi.
        const have: Record<string, number> = {};
        for (const f of found) have[f.code] = (have[f.code] ?? 0) + 1;
        const short = Object.entries(composition).filter(([c, n]) => (have[c] ?? 0) < n);
        if (short.length) {
          activate = false;
          notice = "belum-cukup&pesan=" + encodeURIComponent(`Disimpan nonaktif. Soal belum cukup: ${short.map(([c, n]) => `${c} ${have[c] ?? 0}/${n}`).join(", ")}.`);
          await tx.update(examPackages).set({ isActive: false }).where(eq(examPackages.id, packageId));
        }
      }
    });
  } catch (e) {
    if (pgCode(e) === "23505") return { status: "error", fieldErrors: { slug: "Alamat paket ini sudah dipakai paket lain." }, values };
    if (e instanceof Error && e.message === "NOT_FOUND") return { status: "error", message: "Paket tidak ditemukan. Mungkin sudah dihapus.", values };
    console.error("[paket] simpan gagal", e);
    return { status: "error", message: "Gagal menyimpan paket. Coba lagi.", values };
  }

  revalidatePath("/admin/paket");
  revalidatePath("/paket");
  redirect(`/admin/paket?status=${notice}`);
}

/** Aktifkan atau nonaktifkan paket dari daftar. */
export async function togglePackageAction(formData: FormData) {
  await requireAdmin("/admin/paket");
  const id = formData.get("id");
  const next = formData.get("next") === "1";
  if (typeof id !== "string" || !id) return;
  if (next) {
    const ready = await readinessById(id);
    if (ready && !ready.ok) {
      redirect(`/admin/paket?status=belum-cukup&pesan=${encodeURIComponent(ready.message ?? "Soal belum cukup.")}`);
    }
  }
  await db.update(examPackages).set({ isActive: next }).where(eq(examPackages.id, id));
  revalidatePath("/admin/paket");
  revalidatePath("/paket");
}

export interface DeletePackageState {
  status: "idle" | "error";
  message?: string;
}

export async function deletePackageAction(_prev: DeletePackageState, formData: FormData): Promise<DeletePackageState> {
  await requireAdmin("/admin/paket");
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { status: "error", message: "ID paket tidak valid." };
  try {
    await db.delete(examPackages).where(eq(examPackages.id, id));
  } catch (e) {
    if (pgCode(e) === "23503") return { status: "error", message: "Paket ini sudah pernah dikerjakan peserta. Nonaktifkan saja lewat halaman Edit." };
    console.error("[paket] hapus gagal", e);
    return { status: "error", message: "Gagal menghapus paket." };
  }
  revalidatePath("/admin/paket");
  revalidatePath("/paket");
  redirect("/admin/paket?status=terhapus");
}
