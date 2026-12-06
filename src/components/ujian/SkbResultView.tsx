import Link from "next/link";
import { BookOpen, GraduationCap, RotateCcw, Timer, Clock } from "lucide-react";
import { startExamAction } from "@/app/ujian/actions";
import { buttonClasses } from "@/components/ui/Button";
import { PrintButton } from "@/components/ujian/PrintButton";
import { SkbGroupChart } from "@/components/ujian/SkbGroupChart";
import { levelLabel } from "@/config/categories";
import type { SkbResultDetail } from "@/lib/data/results";
import { cn } from "@/lib/utils";

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });
function duration(sec: number) {
  const m = Math.floor(sec / 60);
  return m > 0 ? `${m} menit ${sec % 60} detik` : `${sec} detik`;
}

/** Halaman hasil SKB: ringkasan nilai, analisis per kelompok kompetensi, dan rekomendasi materi. */
export function SkbResultView({ r, participantName }: { r: SkbResultDetail; participantName: string }) {
  const sessionId = r.sessionId;
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 p-6 text-white sm:p-8 print:border print:border-slate-300 print:bg-none print:text-slate-900">
        <p className="text-sm text-navy-100 print:text-slate-600">SiapSKD · Hasil Simulasi SKB</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{r.packageName}</h1>
        <p className="mt-1 text-sm text-navy-100 print:text-slate-600">
          {participantName} · {dateFmt.format(r.finishedAt)} WIB{levelLabel(r.level) ? ` · ${levelLabel(r.level)}` : ""}
        </p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-navy-100 print:text-slate-600">Nilai akhir</p>
            <p className="text-5xl font-extrabold tabular-nums">
              {r.totalScore} <span className="text-xl font-semibold text-navy-200 print:text-slate-500">/ {r.maxScore}</span>
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="rounded-full bg-gold-400 px-3 py-1.5 text-sm font-bold text-navy-950">Pencapaian {r.percent}%</span>
            <span className="flex items-center gap-3 text-xs text-navy-100 print:text-slate-600">
              <span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5" /> {duration(r.durationSeconds)}</span>
              {r.status === "waktu_habis" && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Waktu habis</span>}
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-4" aria-label="Ringkasan jawaban">
        {[
          ["Total soal", r.totalQuestions, "text-navy-900 bg-navy-50"],
          ["Benar", r.correct, "text-emerald-700 bg-emerald-50"],
          ["Salah", r.wrong, "text-red-700 bg-red-50"],
          ["Kosong", r.blank, "text-slate-700 bg-slate-100"],
        ].map(([label, value, cls]) => (
          <div key={label as string} className={cn("rounded-2xl p-4", cls as string)}>
            <p className="text-sm">{label}</p>
            <p className="text-3xl font-extrabold tabular-nums">{value}</p>
          </div>
        ))}
      </section>

      {r.groups.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <h2 className="px-5 pt-5 font-bold text-navy-950">Analisis per kelompok kompetensi</h2>
          <div className="overflow-x-auto">
            <table className="mt-3 w-full min-w-[560px] text-left text-sm">
              <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Kelompok</th>
                  <th className="px-5 py-3 text-right">Benar</th>
                  <th className="px-5 py-3 text-right">Salah</th>
                  <th className="px-5 py-3 text-right">Kosong</th>
                  <th className="px-5 py-3 text-right">Capaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.groups.map((g) => (
                  <tr key={g.code}>
                    <td className="px-5 py-3.5 font-medium text-navy-950">{g.name}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-emerald-700">{g.correct}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-red-700">{g.wrong}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">{g.blank}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold tabular-nums", g.percent >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>{g.percent}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {r.groups.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 print:break-inside-avoid">
          <h2 className="font-bold text-navy-950">Grafik kemampuan per kategori materi</h2>
          <p className="text-xs text-slate-500">Biru: capaian 70% ke atas. Emas: perlu diperkuat.</p>
          <SkbGroupChart data={r.groups.map((g) => ({ name: g.short, persen: g.percent, benar: g.correct, total: g.total }))} />
        </section>
      )}

      <section className="rounded-2xl border border-gold-200 bg-gold-50 p-5 print:break-inside-avoid">
        <h2 className="flex items-center gap-2 font-bold text-navy-950"><GraduationCap className="h-5 w-5 text-gold-600" aria-hidden /> Rekomendasi materi</h2>
        {r.recommendations.length === 0 ? (
          <p className="mt-2 text-sm text-slate-700">Capaian semua kelompok sudah baik. Pertahankan dengan latihan berkala dan coba tingkat kesulitan yang lebih tinggi.</p>
        ) : (
          <ul className="mt-3 space-y-3 text-sm text-slate-700">
            {r.recommendations.map((g) => (
              <li key={g.code}>
                <Link href={`/materi/${g.slug}`} className="font-semibold text-navy-800 hover:underline">{g.name}</Link> <span className="text-slate-500">({g.percent}% benar)</span>
                {g.weakTopics.length > 0 && <p className="mt-0.5">Perdalam: {g.weakTopics.join(", ")}.</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Link href={`/hasil/${sessionId}/pembahasan`} className={buttonClasses("primary", "md")}><BookOpen className="h-4 w-4" /> Lihat Pembahasan</Link>
        <form action={startExamAction}>
          <input type="hidden" name="slug" value={r.packageSlug} />
          <button type="submit" className={buttonClasses("gold", "md")}><RotateCcw className="h-4 w-4" /> Ulangi Simulasi</button>
        </form>
        <PrintButton />
        <Link href="/dashboard?ujian=skb" className={buttonClasses("ghost", "md")}>Ke Dashboard</Link>
      </div>
    </div>
  );
}
