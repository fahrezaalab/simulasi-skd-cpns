import Link from "next/link";
import { BookOpen, CheckCircle2, Target } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { PrintButton } from "@/components/ujian/PrintButton";
import { LEVEL_INFO } from "@/config/levels";
import type { MiniResult } from "@/lib/data/mini";
import { cn } from "@/lib/utils";

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} menit ${s % 60} detik` : `${s} detik`);

/** Hasil Mini Tryout. Tidak membandingkan dengan passing grade resmi. */
export function MiniResultView({ r, participantName }: { r: MiniResult; participantName: string }) {
  const nextSlug = "/mini";
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 p-6 text-white sm:p-8 print:border print:border-slate-300 print:bg-none print:text-slate-900">
        <p className="text-sm text-navy-100 print:text-slate-600">SiapSKD · Hasil Mini Tryout</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{r.packageName}</h1>
        <p className="mt-1 text-sm text-navy-100 print:text-slate-600">
          {participantName} · {r.exam} · Level {r.level ? LEVEL_INFO[r.level].label : "Campuran"} · {dateFmt.format(r.finishedAt)} WIB
        </p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <p className="text-5xl font-extrabold tabular-nums">
            {r.score} <span className="text-xl font-semibold text-navy-200 print:text-slate-500">/ {r.max}</span>
          </p>
          <div className="text-right text-sm">
            <p className="text-2xl font-bold">{r.percent}%</p>
            <p className="text-navy-100 print:text-slate-600">Pencapaian · {dur(r.durationSeconds)}</p>
          </div>
        </div>
        <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs text-navy-100 print:bg-slate-100 print:text-slate-700">
          Mini Tryout adalah latihan cepat dan tidak menentukan kelulusan passing grade resmi.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Total soal", r.total], ["Benar", r.correct], ["Salah", r.wrong], ["Kosong", r.blank]].map(([l, v]) => (
          <div key={String(l)} className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
            <p className="text-2xl font-extrabold tabular-nums text-navy-950">{v}</p>
            <p className="text-xs text-slate-500">{l}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-bold text-navy-950">Analisis kemampuan per kategori</h2>
        <ul className="mt-4 space-y-3">
          {r.groups.map((g) => (
            <li key={g.code}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-700">{g.name} <span className="text-xs text-slate-400">({g.correct}/{g.total} benar)</span></span>
                <span className="font-semibold tabular-nums text-navy-900">{g.percent}%</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100">
                <div className={cn("h-2 rounded-full", g.percent >= 70 ? "bg-emerald-500" : g.percent >= 50 ? "bg-gold-500" : "bg-rose-500")} style={{ width: `${g.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2 print:hidden">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <h2 className="flex items-center gap-2 font-bold text-navy-950"><CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden /> Sudah dikuasai</h2>
          {r.mastered.length === 0 ? <p className="mt-2 text-sm text-slate-600">Belum ada kategori di atas 70%. Mulai dari materi dasar.</p> : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{r.mastered.map((g) => <li key={g.code}>{g.name} ({g.percent}%)</li>)}</ul>
          )}
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
          <h2 className="flex items-center gap-2 font-bold text-navy-950"><Target className="h-5 w-5 text-amber-600" aria-hidden /> Perlu ditingkatkan</h2>
          {r.improve.length === 0 ? <p className="mt-2 text-sm text-slate-600">Semua kategori sudah di atas 70%. Pertahankan.</p> : (
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {r.improve.map((g) => <li key={g.code}><Link href={g.materiHref} className="font-semibold text-navy-800 hover:underline">{g.name}</Link> ({g.percent}%)</li>)}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 print:hidden">
        <h2 className="flex items-center gap-2 font-bold text-navy-950"><BookOpen className="h-5 w-5 text-gold-600" aria-hidden /> Rekomendasi berikutnya</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>Mini Tryout berikutnya: {r.nextMini.reason}</li>
          <li>
            Full Test: coba {r.exam} Full Test level {LEVEL_INFO[r.fullTestLevel].label} di{" "}
            <Link href={r.exam === "SKB" ? "/paket?ujian=skb" : "/paket"} className="font-semibold text-navy-800 hover:underline">Paket Simulasi</Link>.
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Link href={`/hasil/${r.sessionId}/pembahasan`} className={buttonClasses("primary", "md")}>Lihat pembahasan</Link>
        <Link href={nextSlug} className={buttonClasses("outline", "md")}>Mini Tryout lagi</Link>
        <Link href="/dashboard?ujian=mini" className={buttonClasses("outline", "md")}>Dashboard</Link>
        <PrintButton />
      </div>
    </div>
  );
}
