import type { Metadata } from "next";
import Link from "next/link";
import { FileSpreadsheet, ImageIcon, Pencil, Plus, Search } from "lucide-react";
import { DeleteQuestionButton } from "@/components/admin/DeleteQuestionButton";
import { FormAlert } from "@/components/auth/FormFields";
import { buttonClasses } from "@/components/ui/Button";
import { listQuestions, questionStats } from "@/lib/data/questions";
import { ALL_SUBJECT_CODES, SKB_GROUPS, type AnySubjectCode } from "@/config/categories";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bank Soal" };
export const instant = false;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const SUBJECT_COLOR: Record<string, string> = {
  TWK: "bg-navy-100 text-navy-800",
  TIU: "bg-sky-100 text-sky-800",
  TKP: "bg-gold-100 text-gold-600",
  PEM: "bg-violet-100 text-violet-800",
  DB: "bg-teal-100 text-teal-800",
  JAR: "bg-cyan-100 text-cyan-800",
  KEM: "bg-rose-100 text-rose-800",
  ANA: "bg-orange-100 text-orange-800",
  DAT: "bg-lime-100 text-lime-800",
};
const DIFF_COLOR: Record<string, string> = {
  mudah: "bg-emerald-50 text-emerald-700",
  sedang: "bg-amber-50 text-amber-700",
  sulit: "bg-red-50 text-red-700",
};

export default async function QuestionBankPage({ searchParams }: PageProps<"/admin/soal">) {
  const sp = await searchParams;
  const subject = (ALL_SUBJECT_CODES as string[]).includes(one(sp.subject) ?? "") ? (one(sp.subject) as AnySubjectCode) : undefined;
  const difficulty = ["mudah", "sedang", "sulit"].includes(one(sp.difficulty) ?? "") ? (one(sp.difficulty) as "mudah" | "sedang" | "sulit") : undefined;
  const examLevel = ["easy", "normal", "master"].includes(one(sp.level) ?? "") ? (one(sp.level) as "easy" | "normal" | "master") : undefined;
  const status = ["aktif", "nonaktif"].includes(one(sp.status) ?? "") ? (one(sp.status) as "aktif" | "nonaktif") : undefined;
  const q = one(sp.q)?.trim().slice(0, 100) || undefined;
  const page = Math.max(1, Number.parseInt(one(sp.page) ?? "1", 10) || 1);
  const notice = one(sp.notice);

  const [{ rows, total, pageCount }, stats] = await Promise.all([listQuestions({ subject, difficulty, examLevel, status, q, page }), questionStats()]);

  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (subject) u.set("subject", subject);
    if (difficulty) u.set("difficulty", difficulty);
    if (examLevel) u.set("level", examLevel);
    if (status) u.set("status", status);
    if (q) u.set("q", q);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/admin/soal${s ? `?${s}` : ""}`;
  };

  const select = "h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-navy-500 focus:outline-none focus:ring-4 focus:ring-navy-100";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Bank Soal</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola soal TWK, TIU, dan TKP untuk simulasi.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/soal/import" className={buttonClasses("outline", "md")}>
            <FileSpreadsheet className="h-4 w-4" /> Impor Excel
          </Link>
          <Link href="/admin/soal/baru" className={buttonClasses("primary", "md")}>
            <Plus className="h-4 w-4" /> Tambah Soal
          </Link>
        </div>
      </div>

      {sp.status === "tersimpan" && <FormAlert type="success">Soal berhasil disimpan.</FormAlert>}
      {sp.status === "terhapus" && <FormAlert type="success">Soal berhasil dihapus.</FormAlert>}
      {notice && <FormAlert type="info">{notice}</FormAlert>}

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.subject} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">{s.subject}</p>
            <p className="mt-1 text-2xl font-extrabold text-navy-950">{s.total}</p>
            <p className="text-xs text-slate-500">{s.active} aktif</p>
          </div>
        ))}
      </div>

      <form method="get" action="/admin/soal" className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Cari pertanyaan atau kode..." className={cn(select, "w-full pl-9")} aria-label="Cari soal" />
        </div>
        <select name="subject" defaultValue={subject ?? ""} className={select} aria-label="Kategori">
          <option value="">Semua kategori</option>
          <optgroup label="SKD">
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </optgroup>
          <optgroup label="SKB Pranata Komputer">
            {SKB_GROUPS.map((g) => (
              <option key={g.code} value={g.code}>{g.code} · {g.short}</option>
            ))}
          </optgroup>
        </select>
        <select name="level" defaultValue={examLevel ?? ""} className={select} aria-label="Level ujian">
          <option value="">Semua level</option>
          <option value="easy">EASY</option>
          <option value="normal">NORMAL</option>
          <option value="master">MASTER</option>
        </select>
        <select name="difficulty" defaultValue={difficulty ?? ""} className={select} aria-label="Tingkat">
          <option value="">Semua tingkat</option>
          <option value="mudah">Mudah</option>
          <option value="sedang">Sedang</option>
          <option value="sulit">Sulit</option>
        </select>
        <select name="status" defaultValue={status ?? ""} className={select} aria-label="Status">
          <option value="">Semua status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
        <button type="submit" className={buttonClasses("primary", "sm", "h-10")}>Terapkan</button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Pertanyaan</th>
                <th className="px-4 py-3 font-semibold">Topik</th>
                <th className="px-4 py-3 font-semibold">Tingkat</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada soal yang cocok. {total === 0 && "Jalankan npm run db:seed untuk memuat data contoh."}
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <span className={cn("rounded-md px-2 py-1 text-xs font-bold", SUBJECT_COLOR[r.subject])}>{r.subject}</span>
                    {r.seedKey && <p className="mt-1 text-[11px] text-slate-400">{r.seedKey}</p>}
                  </td>
                  <td className="max-w-md px-4 py-3 text-navy-900">
                    <p className="line-clamp-2">{r.body}</p>
                    {r.hasImage && (
                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                        <ImageIcon className="h-3 w-3" /> bergambar
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.topic ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", DIFF_COLOR[r.difficulty])}>{r.difficulty}</span> <span className="rounded bg-navy-50 px-1.5 py-0.5 text-[11px] font-bold text-navy-700">{r.examLevel.toUpperCase()}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", r.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500")}>
                      {r.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/soal/${r.id}`} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-navy-700 hover:bg-navy-50">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <DeleteQuestionButton id={r.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
          <span>{total} soal</span>
          <div className="flex items-center gap-2">
            {page > 1 ? <Link href={qs(page - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50">Sebelumnya</Link> : <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-slate-300">Sebelumnya</span>}
            <span>Halaman {page} dari {pageCount}</span>
            {page < pageCount ? <Link href={qs(page + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50">Berikutnya</Link> : <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-slate-300">Berikutnya</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
