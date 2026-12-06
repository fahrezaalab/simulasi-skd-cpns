import type { Metadata } from "next";
import Link from "next/link";
import { LevelBarChart, type LevelBarDatum } from "@/components/dashboard/LevelBarChart";
import { ScoreTrendChart } from "@/components/dashboard/ScoreTrendChart";
import { EXAM_LEVELS, LEVEL_INFO } from "@/config/levels";
import { requireUser } from "@/lib/auth/session";
import { getAnalysis } from "@/lib/data/analysis";

export const metadata: Metadata = { title: "Analisis Performa" };
export const instant = false;

export default async function AnalisisPage() {
  const user = await requireUser();
  const a = await getAnalysis(user.id);
  const bar: LevelBarDatum[] = EXAM_LEVELS.map((lv, i) => ({
    name: LEVEL_INFO[lv].label,
    "Full SKD": a.fullByLevel.SKD[i].avgPercent,
    "Full SKB": a.fullByLevel.SKB[i].avgPercent,
    "Mini SKD": a.miniByLevel.SKD[i].avgPercent,
    "Mini SKB": a.miniByLevel.SKB[i].avgPercent,
  }));
  const trend = a.trend.slice(-20).map((t, i) => ({ label: `${i + 1}`, total: t.percent }));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-navy-950">Analisis Performa</h1>
        <p className="mt-1 text-sm text-slate-600">Capaian rata-rata per jenis ujian, level, dan kategori. Hanya dari sesi yang sudah selesai.</p>
      </header>

      {a.totalSessions === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Belum ada data. Selesaikan satu <Link href="/mini" className="font-semibold text-navy-700 hover:underline">Mini Tryout</Link> atau Full Test untuk melihat analisis.
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-bold text-navy-950">Capaian per level (%)</h2>
            <LevelBarChart data={bar} />
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-bold text-navy-950">Perkembangan capaian (% terhadap skor maksimum)</h2>
            <ScoreTrendChart data={trend} domain={[0, 100]} unit="%" />
          </section>

          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-bold text-navy-950">Per kategori dan level</h2>
            <table className="mt-3 w-full min-w-120 text-sm">
              <thead><tr className="text-left text-xs text-slate-500"><th className="py-2">Kategori</th>{EXAM_LEVELS.map((l) => <th key={l} className="py-2">{LEVEL_INFO[l].label}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {a.categories.map((r) => (
                  <tr key={`${r.exam}-${r.code}`}>
                    <td className="py-2 font-medium text-navy-900">{r.exam} {r.name}</td>
                    {EXAM_LEVELS.map((l) => <td key={l} className="py-2 tabular-nums">{r.cells[l] ? `${r.cells[l]!.percent}% (${r.cells[l]!.sessions}x)` : "–"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="rounded-2xl border border-gold-300 bg-gold-50/50 p-5 sm:p-6">
            <h2 className="font-bold text-navy-950">Rekomendasi belajar</h2>
            {a.tips.length === 0 ? <p className="mt-2 text-sm text-slate-600">Belum ada kategori yang perlu perhatian khusus. Lanjutkan latihan bertahap.</p> : (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {a.tips.map((t, i) => <li key={i}><Link href={t.href} className="hover:underline">{t.text}</Link></li>)}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
