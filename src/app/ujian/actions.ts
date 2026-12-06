"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { finishSession, saveAnswer, startOrResumeSession, type SaveResult } from "@/lib/exam/engine";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Mulai (atau lanjutkan) ujian dari halaman detail paket. */
export async function startExamAction(formData: FormData) {
  const slug = formData.get("slug");
  if (typeof slug !== "string" || !SLUG.test(slug)) redirect("/paket");
  const user = await requireUser(slug.startsWith("mini-") ? "/mini" : `/paket/${slug}`);
  const res = await startOrResumeSession(user.id, slug);
  if (!res.ok) redirect(`${slug.startsWith("mini-") ? "/mini" : `/paket/${slug}`}?pesan=${encodeURIComponent(res.message)}`);
  redirect(`/ujian/${res.sessionId}`);
}

/** Autosave satu jawaban atau tanda ragu-ragu. */
export async function saveAnswerAction(sessionId: string, questionId: string, optionId: string | null, doubtful: boolean): Promise<SaveResult> {
  const user = await requireUser();
  if (!UUID.test(sessionId) || !UUID.test(questionId) || (optionId !== null && !UUID.test(optionId))) return { ok: false, code: "invalid" };
  try {
    return await saveAnswer(sessionId, user.id, questionId, optionId, Boolean(doubtful));
  } catch (e) {
    console.error("[ujian] simpan jawaban gagal", e);
    return { ok: false, code: "error" };
  }
}

/** Selesaikan ujian. Aman dipanggil berulang (double submit tidak menghasilkan hasil ganda). */
export async function finishExamAction(sessionId: string): Promise<{ ok: boolean }> {
  const user = await requireUser();
  if (!UUID.test(sessionId)) return { ok: false };
  try {
    return { ok: await finishSession(sessionId, user.id) };
  } catch (e) {
    console.error("[ujian] selesai gagal", e);
    return { ok: false };
  }
}
