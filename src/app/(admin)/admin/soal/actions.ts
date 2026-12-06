"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { media, questionOptions, questions, subjects, topics } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { MAX_IMPORT_BYTES, parseQuestionWorkbook, type ImportError } from "@/lib/excel/questions";
import {
  LABELS,
  MAX_IMAGE_BYTES,
  formToValues,
  questionErrors,
  questionSchema,
  sniffImage,
  valuesToInput,
  type QuestionFormValues,
  type SubjectCodeT,
} from "@/lib/validation/question";

export interface QuestionFormState {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: QuestionFormValues;
}

async function subjectIdOf(code: SubjectCodeT) {
  const [s] = await db.select({ id: subjects.id }).from(subjects).where(eq(subjects.code, code)).limit(1);
  return s?.id ?? null;
}

/** Tambah atau ubah soal. Hanya admin; validasi dilakukan ulang di server. */
export async function saveQuestionAction(_prev: QuestionFormState, formData: FormData): Promise<QuestionFormState> {
  const admin = await requireAdmin("/admin/soal");
  const id = typeof formData.get("id") === "string" ? (formData.get("id") as string) : "";
  const values = formToValues(formData);

  const parsed = questionSchema.safeParse(valuesToInput(values));
  if (!parsed.success) return { status: "error", fieldErrors: questionErrors(parsed.error), values };
  const d = parsed.data;

  const subjectId = await subjectIdOf(d.subject);
  if (!subjectId) return { status: "error", message: "Kategori tidak ditemukan. Jalankan npm run db:seed.", values };

  // Topik harus milik kategori yang dipilih.
  if (d.topicId) {
    const [t] = await db.select({ id: topics.id }).from(topics).where(and(eq(topics.id, d.topicId), eq(topics.subjectId, subjectId))).limit(1);
    if (!t) return { status: "error", fieldErrors: { topicId: "Topik tidak sesuai dengan kategori." }, values };
  }

  // Gambar (opsional)
  const file = formData.get("image");
  let newImage: { mime: string; data: Buffer } | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_IMAGE_BYTES) return { status: "error", fieldErrors: { image: "Ukuran gambar maksimal 1 MB." }, values };
    const data = Buffer.from(await file.arrayBuffer());
    const mime = sniffImage(data);
    if (!mime) return { status: "error", fieldErrors: { image: "Format gambar harus PNG, JPEG, GIF, atau WEBP." }, values };
    newImage = { mime, data };
  }
  const removeImage = formData.get("removeImage") === "on";

  try {
    await db.transaction(async (tx) => {
      let imageId: string | null | undefined = undefined; // undefined = tidak diubah
      let oldImageId: string | null = null;

      if (id) {
        const [cur] = await tx.select({ imageId: questions.imageId }).from(questions).where(eq(questions.id, id)).limit(1);
        if (!cur) throw new Error("NOT_FOUND");
        oldImageId = cur.imageId;
      }
      if (newImage) {
        const [m] = await tx
          .insert(media)
          .values({ mimeType: newImage.mime, sizeBytes: newImage.data.length, data: newImage.data, createdBy: admin.id })
          .returning({ id: media.id });
        imageId = m.id;
      } else if (removeImage) {
        imageId = null;
      }

      const base = {
        subjectId,
        topicId: d.topicId,
        body: d.body,
        difficulty: d.difficulty,
        examLevel: d.examLevel,
        explanation: d.explanation || null,
        tips: d.tips || null,
        applicationExample: d.applicationExample || null,
        reference: d.reference || null,
        level: d.level || null,
        isActive: d.isActive,
        ...(imageId !== undefined ? { imageId } : {}),
      };

      let qid = id;
      if (id) {
        await tx.update(questions).set(base).where(eq(questions.id, id));
      } else {
        const [q] = await tx.insert(questions).values({ ...base, createdBy: admin.id }).returning({ id: questions.id });
        qid = q.id;
      }

      // Opsi diperbarui di tempat (per label) agar jawaban peserta lama tetap terhubung.
      for (const [i, o] of d.options.entries()) {
        const v = { questionId: qid, label: LABELS[i], body: o.body, weight: o.weight, isCorrect: o.isCorrect, reason: o.reason || null };
        await tx
          .insert(questionOptions)
          .values(v)
          .onConflictDoUpdate({ target: [questionOptions.questionId, questionOptions.label], set: v });
      }

      if (oldImageId && imageId !== undefined && imageId !== oldImageId) {
        await tx.delete(media).where(eq(media.id, oldImageId));
      }
    });
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") return { status: "error", message: "Soal tidak ditemukan.", values };
    console.error("[soal] simpan gagal", e);
    return { status: "error", message: "Gagal menyimpan soal. Silakan coba lagi.", values };
  }

  revalidatePath("/admin/soal");
  redirect("/admin/soal?status=tersimpan");
}

export interface DeleteState {
  status: "idle" | "error";
  message?: string;
}

/** Hapus soal. Soal yang sudah dipakai pada paket/ujian tidak dapat dihapus (nonaktifkan saja). */
export async function deleteQuestionAction(_prev: DeleteState, formData: FormData): Promise<DeleteState> {
  await requireAdmin("/admin/soal");
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { status: "error", message: "ID soal tidak valid." };

  try {
    await db.delete(questions).where(eq(questions.id, id));
  } catch (e) {
    const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23503") {
      return { status: "error", message: "Soal ini sudah dipakai dalam paket atau ujian. Nonaktifkan saja lewat halaman Edit." };
    }
    console.error("[soal] hapus gagal", e);
    return { status: "error", message: "Gagal menghapus soal." };
  }

  revalidatePath("/admin/soal");
  redirect("/admin/soal?status=terhapus");
}

export interface ImportState {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: ImportError[];
  imported?: number;
}

/** Impor massal dari Excel. Semua baris dicek dulu; bila ada yang salah, tidak ada yang disimpan. */
export async function importQuestionsAction(_prev: ImportState, formData: FormData): Promise<ImportState> {
  const admin = await requireAdmin("/admin/soal/import");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { status: "error", message: "Pilih berkas Excel (.xlsx) terlebih dahulu." };
  if (!file.name.toLowerCase().endsWith(".xlsx")) return { status: "error", message: "Format berkas harus .xlsx." };
  if (file.size > MAX_IMPORT_BYTES) return { status: "error", message: "Ukuran berkas maksimal 2 MB." };

  let parsed;
  try {
    parsed = await parseQuestionWorkbook(Buffer.from(await file.arrayBuffer()));
  } catch (e) {
    console.error("[import] gagal membaca", e);
    return { status: "error", message: "Berkas tidak dapat dibaca. Pastikan formatnya .xlsx yang valid." };
  }
  if (parsed.errors.length > 0) {
    return { status: "error", message: `Ditemukan ${parsed.errors.length} baris bermasalah. Tidak ada soal yang disimpan.`, errors: parsed.errors.slice(0, 50) };
  }
  if (parsed.rows.length === 0) return { status: "error", message: "Tidak ada baris soal pada berkas." };

  const allSubjects = await db.select().from(subjects);
  const subjectId = Object.fromEntries(allSubjects.map((s) => [s.code, s.id]));
  const allTopics = await db.select().from(topics);
  const findTopic = (subject: string, name: string) => {
    const n = name.trim().toLowerCase();
    if (!n) return null;
    return allTopics.find((t) => t.subjectId === subjectId[subject] && (t.name.toLowerCase() === n || t.slug === n))?.id ?? null;
  };

  await db.transaction(async (tx) => {
    for (const r of parsed.rows) {
      const i = r.input;
      const [q] = await tx
        .insert(questions)
        .values({
          subjectId: subjectId[i.subject],
          topicId: findTopic(i.subject, r.topicName),
          body: i.body,
          difficulty: i.difficulty,
          examLevel: i.examLevel,
          explanation: i.explanation || null,
          tips: i.tips || null,
          isActive: i.isActive,
          createdBy: admin.id,
        })
        .returning({ id: questions.id });
      await tx.insert(questionOptions).values(
        i.options.map((o, n) => ({ questionId: q.id, label: LABELS[n], body: o.body, weight: o.weight, isCorrect: o.isCorrect, reason: o.reason || null })),
      );
    }
  });

  revalidatePath("/admin/soal");
  return { status: "success", imported: parsed.rows.length, message: `${parsed.rows.length} soal berhasil diimpor.` };
}
