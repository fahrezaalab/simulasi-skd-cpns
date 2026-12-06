import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, BookOpen, CheckCircle2, Clock, RotateCcw, Timer } from "lucide-react";
import { startExamAction } from "@/app/ujian/actions";
import { PrintButton } from "@/components/ujian/PrintButton";
import { ResultChart, type ChartRow } from "@/components/ujian/ResultChart";
import { buttonClasses } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth/session";
import { MiniResultView } from "@/components/ujian/MiniResultView";
import { getMiniResult } from "@/lib/data/mini";
import { SkbResultView } from "@/components/ujian/SkbResultView";
import { getResultDetail, getSessionCategory, getSkbResult, isOwnRunningSession } from "@/lib/data/results";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Hasil Ujian" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SUBJECT_NAME = { TWK: "Tes Wawasan Kebangsaan", TIU: "Tes Intelegensia Umum", TKP: "Tes Karakteristik Pribadi" } as const;
const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });

function duration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} menit ${s} detik` : `${s} detik`;
}

export default async function ResultPage({ params }: PageProps<"/hasil/[sessionId]">) {
  const { sessionId } = await params;
  if (!UUID.test(sessionId)) notFound();
  const user = await requireUser(`/hasil/${sessionId}`);
  const mini = await getMiniResult(sessionId, user.id);
  if (mini) return <MiniResultView r={mini} participantName={user.fullName} />;
  if ((await getSessionCategory(sessionId, user.id)) === "SKB") {
    const skb = await getSkbResult(sessionId, user.id);
    if (skb) return <SkbResultView r={skb} participantName={user.fullName} />;
  }
  const r = await getResultDetail(sessionId, user.id);

  if (!r) {
    // Hanya sesi milik sendiri yang masih berjalan yang diarahkan ke ujian; selain itu 404.
    if (!(await isOwnRunningSession(sessionId, user.id))) notFound();
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">Ujian ini masih berlangsung. Hasil tersedia setelah ujian diselesaikan.</p>
        <Link href={`/ujian/${sessionId}`} className={buttonClasses("primary", "md", "mt-4")}>Buka ujian</Link>
      </div>
    );
  }

  const present = r.evaluation.subjects.filter((s) => s.present);
  const max = present.reduce((a, s) => a + s.max, 0);
  const chart: ChartRow[] = present.map((s) => ({
    name: s.subject,
    kamu: Math.round((s.score / s.max) * 100),
    ambang: Math.min(100, Math.round((s.threshold / s.max) * 100)),
    skor: s.score,
    batas: s.threshold,
    max: s.max,
  }));
  const overall = r.evaluation.passed;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 p-6 text-white sm:p-8 print:border print:border-slate-300 print:bg-none print:text-slate-900">
        <p className="text-sm text-navy-100 print:text-slate-600">SiapSKD · Hasil Simulasi</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{r.packageName}</h1>
        <p className="mt-1 text-sm text-navy-100 print:text-slate-600">
          {user.fullName} · {dateFmt.format(r.finishedAt)} WIB
        </p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-navy-100 print:text-slate-600">Total nilai</p>
            <p className="text-5xl font-extrabold tabular-nums">
              {r.totalScore} <span className="text-xl font-semibold text-navy-200 print:text-slate-500">/ {max}</span>
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            {overall === null ? (
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold print:bg-slate-100">Ambang batas berlaku untuk simulasi lengkap</span>
            ) : overall ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1.5 text-sm font-bold text-emerald-950"><CheckCircle2 className="h-4 w-4" /> Memenuhi ambang batas</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1.5 text-sm font-bold text-navy-950"><AlertCircle className="h-4 w-4" /> Belum memenuhi ambang batas</span>
            )}
            <span className="flex items-center gap-3 text-xs text-navy-100 print:text-slate-600">
              <span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5" /> {duration(r.durationSeconds)}</span>
              {r.status === "waktu_habis" && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Waktu habis</span>}
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Ringkasan jawaban">
        {[
          ["Benar (TWK/TIU)", r.correctCount, "text-emerald-700 bg-emerald-50"],
          ["Salah (TWK/TIU)", r.wrongCount, "text-red-700 bg-red-50"],
          ["Tidak dijawab", r.blankCount, "text-slate-700 bg-slate-100"],
        ].map(([label, value, cls]) => (
          <div key={label as string} className={cn("rounded-2xl p-4", cls as string)}>
            <p className="text-sm">{label}</p>
            <p className="text-3xl font-extrabold tabular-nums">{value}</p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Subtes</th>
                <th className="px-5 py-3 text-right">Nilai</th>
                <th className="px-5 py-3 text-right">Maks</th>
                <th className="px-5 py-3 text-right">Ambang batas</th>
                <th className="px-5 py-3">Rincian</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {present.map((s) => {
                const b = r.breakdown[s.subject];
                return (
                  <tr key={s.subject}>
                    <td className="px-5 py-3.5"><p className="font-semibold text-navy-950">{s.subject}</p><p className="text-xs text-slate-500">{SUBJECT_NAME[s.subject]}</p></td>
                    <td className="px-5 py-3.5 text-right text-lg font-bold tabular-nums text-navy-900">{s.score}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">{s.max}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">{s.threshold}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {s.subject === "TKP" ? `Terjawab ${b.answered} dari ${b.total}` : `Benar ${b.correct} · Salah ${b.wrong} · Kosong ${b.total - b.answered}`}
                    </td>
                    <td className="px-5 py-3.5">
                      {s.passed ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Memenuhi</span> : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Belum memenuhi</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 print:break-inside-avoid">
        <h2 className="font-bold text-navy-950">Nilai dibanding ambang batas</h2>
        <ResultChart data={chart} />
      </section>

      <p className="rounded-xl bg-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600">
        Ambang batas di atas mengikuti pengaturan administrator SiapSKD{r.grade.note ? " (nilai awal berupa contoh)" : ""} dan bukan ketetapan resmi CPNS 2027, yang belum diumumkan. Informasi resmi hanya dari portal pemerintah.
      </p>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Link href={`/hasil/${sessionId}/pembahasan`} className={buttonClasses("primary", "md")}><BookOpen className="h-4 w-4" /> Lihat Pembahasan</Link>
        <form action={startExamAction}>
          <input type="hidden" name="slug" value={r.packageSlug} />
          <button type="submit" className={buttonClasses("gold", "md")}><RotateCcw className="h-4 w-4" /> Ulangi Simulasi</button>
        </form>
        <PrintButton />
        <Link href="/dashboard" className={buttonClasses("ghost", "md")}>Ke Dashboard</Link>
      </div>
    </div>
  );
}
