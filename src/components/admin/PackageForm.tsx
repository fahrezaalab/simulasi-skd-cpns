"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import { savePackageAction, type PackageFormState } from "@/app/(admin)/admin/paket/actions";
import { FormAlert } from "@/components/auth/FormFields";
import { JOB_LEVELS, SKB_CODES, SKD_CODES, SUBJECT_NAMES, SUBJECT_SHORT, type AnySubjectCode } from "@/config/categories";
import { KINDS_BY_CATEGORY, PACKAGE_KINDS, slugify, type PackageFormValues } from "@/lib/validation/package";
import type { SelectableQuestion } from "@/lib/data/packages";
import { cn } from "@/lib/utils";

interface Props {
  initial: PackageFormValues;
  questions: SelectableQuestion[];
  packageId?: string;
}

const field = "block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4";
const ok = "border-slate-300 focus:border-navy-500 focus:ring-navy-100";
const bad = "border-red-400 focus:border-red-500 focus:ring-red-100";

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs font-medium text-red-600">{msg}</p> : null;
}

export function PackageForm({ initial, questions, packageId }: Props) {
  const [state, action, pending] = useActionState<PackageFormState, FormData>(savePackageAction, { status: "idle" });
  const e = state.fieldErrors ?? {};

  // Semua isian dikontrol agar tidak hilang bila server menolak.
  const [v, setV] = useState<PackageFormValues>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(packageId));
  const [selected, setSelected] = useState<Set<string>>(new Set(initial.questionIds));
  const [search, setSearch] = useState("");
  const set = <K extends keyof PackageFormValues>(k: K, val: PackageFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const category = v.category === "SKB" ? "SKB" : "SKD";
  const SUBJECTS: AnySubjectCode[] = category === "SKB" ? SKB_CODES : SKD_CODES;
  const kinds = PACKAGE_KINDS.filter((k) => KINDS_BY_CATEGORY[category].includes(k.value));
  const counts = useMemo(() => {
    const c: Partial<Record<AnySubjectCode, number>> = {};
    for (const q of questions) if (selected.has(q.id)) c[q.subject] = (c[q.subject] ?? 0) + 1;
    return c;
  }, [questions, selected]);
  const changeCategory = (next: string) => {
    setV((p) => ({ ...p, category: next, kind: KINDS_BY_CATEGORY[next as "SKD" | "SKB"][0], level: "" }));
    setSelected(new Set()); // soal SKD dan SKB tidak boleh bercampur dalam satu paket
  };
  const inactiveSelected = questions.filter((q) => selected.has(q.id) && !q.isActive).length;
  const term = search.trim().toLowerCase();

  const toggle = (id: string) =>
    setSelected((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const setSubject = (subject: string, on: boolean) =>
    setSelected((p) => {
      const n = new Set(p);
      for (const q of questions) {
        if (q.subject !== subject) continue;
        if (on && q.isActive) n.add(q.id);
        if (!on) n.delete(q.id);
      }
      return n;
    });

  return (
    <form action={action} className="space-y-6" noValidate>
      {packageId && <input type="hidden" name="id" value={packageId} />}
      {state.message && <FormAlert type="error">{state.message}</FormAlert>}
      {Object.keys(e).length > 0 && <FormAlert type="error">Ada isian yang perlu diperbaiki. Periksa pesan di bawah kolom yang berwarna merah.</FormAlert>}

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-navy-900">Nama paket</label>
          <input
            id="name"
            name="name"
            value={v.name}
            onChange={(ev) => {
              set("name", ev.target.value);
              if (!slugTouched) set("slug", slugify(ev.target.value));
            }}
            className={cn(field, e.name ? bad : ok)}
            placeholder="Contoh: Simulasi SKD Lengkap #2"
          />
          <Err msg={e.name} />
        </div>
        <div>
          <label htmlFor="slug" className="mb-1.5 block text-sm font-medium text-navy-900">Alamat paket (slug)</label>
          <input
            id="slug"
            name="slug"
            value={v.slug}
            onChange={(ev) => {
              setSlugTouched(true);
              set("slug", ev.target.value);
            }}
            className={cn(field, e.slug ? bad : ok)}
          />
          <p className="mt-1 text-xs text-slate-500">Dipakai di tautan: /paket/{v.slug || "alamat-paket"}</p>
          <Err msg={e.slug} />
        </div>
        <div>
          <label htmlFor="durationMinutes" className="mb-1.5 block text-sm font-medium text-navy-900">Durasi (menit)</label>
          <input id="durationMinutes" name="durationMinutes" inputMode="numeric" value={v.durationMinutes} onChange={(ev) => set("durationMinutes", ev.target.value)} className={cn(field, e.durationMinutes ? bad : ok)} />
          <Err msg={e.durationMinutes} />
        </div>
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-navy-900">Kategori ujian</label>
          <select id="category" name="category" value={category} onChange={(ev) => changeCategory(ev.target.value)} disabled={Boolean(packageId)} className={cn(field, ok)}>
            <option value="SKD">SKD CPNS (TWK, TIU, TKP)</option>
            <option value="SKB">SKB Pranata Komputer Ahli</option>
          </select>
          {packageId && <input type="hidden" name="category" value={category} />}
          <Err msg={e.category} />
        </div>
        <div>
          <label htmlFor="kind" className="mb-1.5 block text-sm font-medium text-navy-900">Jenis paket</label>
          <select id="kind" name="kind" value={v.kind} onChange={(ev) => set("kind", ev.target.value)} className={cn(field, e.kind ? bad : ok)}>
            {kinds.map((k) => (
              <option key={k.value} value={k.value}>{k.label}</option>
            ))}
          </select>
          <Err msg={e.kind} />
        </div>
        <div>
          <label htmlFor="difficulty" className="mb-1.5 block text-sm font-medium text-navy-900">Tingkat kesulitan</label>
          <select id="difficulty" name="difficulty" value={v.difficulty} onChange={(ev) => set("difficulty", ev.target.value)} className={cn(field, ok)}>
            <option value="">Campuran / tidak ditentukan</option>
            <option value="mudah">Mudah</option>
            <option value="sedang">{category === "SKB" ? "Menengah" : "Sedang"}</option>
            <option value="sulit">Sulit</option>
          </select>
        </div>
        <div>
          <label htmlFor="examLevel" className="mb-1.5 block text-sm font-medium text-navy-900">Level ujian</label>
          <select id="examLevel" name="examLevel" value={v.examLevel} onChange={(ev) => set("examLevel", ev.target.value)} className={cn(field, ok)}>
            <option value="">Campuran (paket lama)</option>
            <option value="easy">EASY</option>
            <option value="normal">NORMAL</option>
            <option value="master">MASTER</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">Paket berlevel hanya boleh berisi soal level yang sama; Full Test berlevel butuh komposisi lengkap untuk bisa aktif.</p>
        </div>
        {category === "SKB" && (
          <div>
            <label htmlFor="level" className="mb-1.5 block text-sm font-medium text-navy-900">Jenjang jabatan</label>
            <select id="level" name="level" value={v.level} onChange={(ev) => set("level", ev.target.value)} className={cn(field, ok)}>
              <option value="">Semua jenjang</option>
              {JOB_LEVELS.map((j) => (
                <option key={j.value} value={j.value}>{j.label}</option>
              ))}
            </select>
          </div>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-navy-900">Deskripsi (opsional)</label>
          <textarea id="description" name="description" rows={3} value={v.description} onChange={(ev) => set("description", ev.target.value)} className={cn(field, e.description ? bad : ok)} />
          <Err msg={e.description} />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
          {(
            [
              ["shuffleQuestions", "Acak urutan soal"],
              ["shuffleOptions", "Acak urutan pilihan jawaban"],
              ["isActive", "Paket aktif (tampil untuk peserta)"],
            ] as const
          ).map(([name, label]) => (
            <label key={name} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name={name} checked={v[name]} onChange={(ev) => set(name, ev.target.checked)} className="h-4 w-4 rounded border-slate-300 text-navy-700" />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-navy-950">Pilih soal</h2>
            <p className="text-sm text-slate-500">
              Terpilih: <strong>{selected.size}</strong> soal ({SUBJECTS.map((c) => `${SUBJECT_SHORT[c]} ${counts[c] ?? 0}`).join(" · ")})
            </p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(ev) => setSearch(ev.target.value)} placeholder="Cari isi soal…" aria-label="Cari soal" className="h-10 w-56 rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-navy-500 focus:outline-none focus:ring-4 focus:ring-navy-100" />
          </div>
        </div>
        {inactiveSelected > 0 && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{inactiveSelected} soal terpilih berstatus nonaktif dan tidak akan muncul saat ujian.</p>}
        <Err msg={e.questionIds} />

        <div className="mt-4 space-y-5">
          {SUBJECTS.map((s) => {
            const list = questions.filter((q) => q.subject === s);
            const shown = list.filter((q) => !term || q.body.toLowerCase().includes(term));
            return (
              <div key={s}>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-navy-900">{SUBJECT_NAMES[s]} <span className="font-normal text-slate-500">({list.length} soal di bank)</span></h3>
                  <span className="flex gap-1 text-xs">
                    <button type="button" onClick={() => setSubject(s, true)} className="rounded-lg px-2 py-1 font-medium text-navy-700 hover:bg-navy-50">Pilih semua aktif</button>
                    <button type="button" onClick={() => setSubject(s, false)} className="rounded-lg px-2 py-1 font-medium text-slate-600 hover:bg-slate-100">Kosongkan</button>
                  </span>
                </div>
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                  {shown.length === 0 && <li className="px-3 py-3 text-sm text-slate-500">Tidak ada soal.</li>}
                  {shown.map((q) => (
                    <li key={q.id}>
                      <label className="flex cursor-pointer items-start gap-3 px-3 py-2 text-sm hover:bg-slate-50">
                        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-navy-700" checked={selected.has(q.id)} onChange={() => toggle(q.id)} />
                        <span className="min-w-0 flex-1 text-slate-700">{q.body}</span>
                        <span className="shrink-0 text-xs text-slate-400">{q.examLevel.toUpperCase()} · {q.difficulty}{q.isActive ? "" : " · nonaktif"}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        {/* Soal terpilih dikirim lewat input tersembunyi agar tetap terkirim walau daftar sedang difilter. */}
        {questions.filter((q) => selected.has(q.id)).map((q) => (
          <input key={q.id} type="hidden" name="questionIds" value={q.id} />
        ))}
      </section>

      <div className="flex items-center justify-end gap-3">
        <Link href="/admin/paket" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</Link>
        <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-70">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Simpan paket
        </button>
      </div>
    </form>
  );
}
