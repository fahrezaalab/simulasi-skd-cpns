"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ImageIcon, Loader2 } from "lucide-react";
import { saveQuestionAction, type QuestionFormState } from "@/app/(admin)/admin/soal/actions";
import { FormAlert } from "@/components/auth/FormFields";
import { JOB_LEVELS, SKB_GROUPS, isSkbCode, type AnySubjectCode } from "@/config/categories";
import { LABELS, usesReasons, type QuestionFormValues } from "@/lib/validation/question";
import { cn } from "@/lib/utils";

interface TopicOpt {
  id: string;
  name: string;
  subject: AnySubjectCode;
}

interface Props {
  topics: TopicOpt[];
  initial: QuestionFormValues;
  questionId?: string;
  imageId?: string | null;
}

const field = "block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4";
const ok = "border-slate-300 focus:border-navy-500 focus:ring-navy-100";
const bad = "border-red-400 focus:border-red-500 focus:ring-red-100";

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs font-medium text-red-600">{msg}</p> : null;
}

export function QuestionForm({ topics, initial, questionId, imageId }: Props) {
  const [state, action, pending] = useActionState<QuestionFormState, FormData>(saveQuestionAction, { status: "idle" });
  const v = state.values ?? initial;
  const e = state.fieldErrors ?? {};
  const [subject, setSubject] = useState(v.subject || "TWK");
  const [preview, setPreview] = useState<string | null>(null);
  const isTkp = subject === "TKP";
  const isSkb = isSkbCode(subject);
  const reasons = usesReasons(subject);
  const subjectTopics = topics.filter((t) => t.subject === subject);

  return (
    <form action={action} className="space-y-6" noValidate>
      {questionId && <input type="hidden" name="id" value={questionId} />}
      {state.message && <FormAlert type="error">{state.message}</FormAlert>}
      {Object.keys(e).length > 0 && <FormAlert type="error">Ada isian yang perlu diperbaiki. Periksa pesan di bawah kolom yang berwarna merah.</FormAlert>}

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-navy-900">Kategori</label>
          <select id="subject" name="subject" value={subject} onChange={(ev) => setSubject(ev.target.value)} className={cn(field, e.subject ? bad : ok)}>
            <optgroup label="SKD">
              <option value="TWK">TWK</option>
              <option value="TIU">TIU</option>
              <option value="TKP">TKP</option>
            </optgroup>
            <optgroup label="SKB Pranata Komputer">
              {SKB_GROUPS.map((g) => (
                <option key={g.code} value={g.code}>{g.code} · {g.name}</option>
              ))}
            </optgroup>
          </select>
          <Err msg={e.subject} />
        </div>
        <div>
          <label htmlFor="topicId" className="mb-1.5 block text-sm font-medium text-navy-900">Topik</label>
          <select key={subject} id="topicId" name="topicId" defaultValue={v.subject === subject ? v.topicId : ""} className={cn(field, e.topicId ? bad : ok)}>
            <option value="">(tanpa topik)</option>
            {subjectTopics.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <Err msg={e.topicId} />
        </div>
        <div>
          <label htmlFor="difficulty" className="mb-1.5 block text-sm font-medium text-navy-900">Tingkat kesulitan</label>
          <select id="difficulty" name="difficulty" defaultValue={v.difficulty || "sedang"} className={cn(field, e.difficulty ? bad : ok)}>
            <option value="mudah">Mudah</option>
            <option value="sedang">Sedang / Menengah</option>
            <option value="sulit">Sulit</option>
          </select>
          <Err msg={e.difficulty} />
        </div>
        <div>
          <label htmlFor="examLevel" className="mb-1.5 block text-sm font-medium text-navy-900">Level ujian</label>
          <select id="examLevel" name="examLevel" defaultValue={v.examLevel || "normal"} className={cn(field, e.examLevel ? bad : ok)}>
            <option value="easy">EASY (pemula)</option>
            <option value="normal">NORMAL (menengah)</option>
            <option value="master">MASTER (lanjutan)</option>
          </select>
          <Err msg={e.examLevel} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div>
          <label htmlFor="body" className="mb-1.5 block text-sm font-medium text-navy-900">Pertanyaan</label>
          <textarea id="body" name="body" rows={5} defaultValue={v.body} className={cn(field, e.body ? bad : ok)} placeholder="Tulis pertanyaan di sini" />
          <Err msg={e.body} />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Gambar soal (opsional, mis. soal figural)</span>
          <div className="flex flex-wrap items-start gap-4">
            {(preview || imageId) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview ?? `/api/media/${imageId}`} alt="Gambar soal" className="max-h-40 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1" />
            )}
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50">
                <ImageIcon className="h-4 w-4" /> Pilih gambar
                <input
                  type="file"
                  name="image"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  className="sr-only"
                  onChange={(ev) => {
                    const f = ev.target.files?.[0];
                    setPreview(f ? URL.createObjectURL(f) : null);
                  }}
                />
              </label>
              <p className="text-xs text-slate-500">PNG, JPEG, GIF, atau WEBP. Maksimal 1 MB.</p>
              {imageId && (
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" name="removeImage" className="h-4 w-4 rounded border-slate-300" /> Hapus gambar saat ini
                </label>
              )}
              <Err msg={e.image} />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">Pilihan jawaban</h2>
        <p className="mt-1 text-xs text-slate-500">
          {isTkp ? "TKP: beri bobot 1 sampai 5 pada setiap pilihan dan tulis alasan penilaiannya." : isSkb ? "SKB: pilih satu kunci jawaban dan jelaskan mengapa setiap pilihan benar atau salah (ditampilkan di pembahasan)." : "TWK/TIU: pilih satu kunci jawaban (bernilai 5, lainnya 0)."}
        </p>
        {e.correct && <p className="mt-2 text-xs font-medium text-red-600">{e.correct}</p>}
        <div className="mt-4 space-y-4">
          {LABELS.map((l) => (
            <div key={l} className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-start gap-3">
                <span className="mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy-700 text-xs font-bold text-white">{l}</span>
                <div className="min-w-0 flex-1 space-y-2">
                  <textarea
                    name={`body_${l}`}
                    rows={2}
                    defaultValue={v[`body_${l}`]}
                    aria-label={`Teks pilihan ${l}`}
                    className={cn(field, e[`body_${l}`] ? bad : ok)}
                    placeholder={`Teks pilihan ${l}`}
                  />
                  <Err msg={e[`body_${l}`]} />
                  {isTkp ? (
                    <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
                      <div>
                        <select name={`weight_${l}`} defaultValue={v[`weight_${l}`] || ""} aria-label={`Bobot pilihan ${l}`} className={cn(field, e[`weight_${l}`] ? bad : ok)}>
                          <option value="">Bobot...</option>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>Bobot {n}</option>
                          ))}
                        </select>
                        <Err msg={e[`weight_${l}`]} />
                      </div>
                      <input name={`reason_${l}`} defaultValue={v[`reason_${l}`]} aria-label={`Alasan pilihan ${l}`} className={cn(field, ok)} placeholder="Alasan penilaian (opsional)" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input type="radio" name="correct" value={l} defaultChecked={v.correct === l} className="h-4 w-4 accent-navy-700" /> Kunci jawaban
                      </label>
                      {reasons && <input name={`reason_${l}`} defaultValue={v[`reason_${l}`]} aria-label={`Alasan pilihan ${l}`} className={cn(field, ok)} placeholder="Mengapa pilihan ini benar/salah (opsional)" />}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div>
          <label htmlFor="explanation" className="mb-1.5 block text-sm font-medium text-navy-900">Pembahasan</label>
          <textarea id="explanation" name="explanation" rows={4} defaultValue={v.explanation} className={cn(field, e.explanation ? bad : ok)} />
          <Err msg={e.explanation} />
        </div>
        <div>
          <label htmlFor="tips" className="mb-1.5 block text-sm font-medium text-navy-900">Tips menyelesaikan soal</label>
          <textarea id="tips" name="tips" rows={2} defaultValue={v.tips} className={cn(field, e.tips ? bad : ok)} />
          <Err msg={e.tips} />
        </div>
        {isSkb && (
          <>
            <div>
              <label htmlFor="applicationExample" className="mb-1.5 block text-sm font-medium text-navy-900">Contoh penerapan dalam pekerjaan Pranata Komputer</label>
              <textarea id="applicationExample" name="applicationExample" rows={3} defaultValue={v.applicationExample} className={cn(field, e.applicationExample ? bad : ok)} />
              <Err msg={e.applicationExample} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reference" className="mb-1.5 block text-sm font-medium text-navy-900">Referensi materi (opsional)</label>
                <input id="reference" name="reference" defaultValue={v.reference} className={cn(field, e.reference ? bad : ok)} />
                <Err msg={e.reference} />
              </div>
              <div>
                <label htmlFor="level" className="mb-1.5 block text-sm font-medium text-navy-900">Jenjang jabatan</label>
                <select id="level" name="level" defaultValue={v.level ?? ""} className={cn(field, ok)}>
                  <option value="">Semua jenjang</option>
                  {JOB_LEVELS.map((j) => (
                    <option key={j.value} value={j.value}>{j.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="isActive" defaultChecked={v.isActive !== "" ? v.isActive === "on" : true} className="h-4 w-4 rounded border-slate-300 accent-navy-700" />
          Soal aktif (dapat dipakai pada ujian)
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-navy-700 px-6 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-70"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {pending ? "Menyimpan..." : "Simpan soal"}
        </button>
        <Link href="/admin/soal" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</Link>
      </div>
    </form>
  );
}
