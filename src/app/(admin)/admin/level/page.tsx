import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_LEVELS, FULL_COMPOSITION, MINI_KINDS } from "@/config/levels";
import { SUBJECT_SHORT, type AnySubjectCode } from "@/config/categories";
import { requireAdmin } from "@/lib/auth/session";
import { levelStats } from "@/lib/data/questions";
import { getLevelUsage } from "@/lib/data/admin-stats";

export const metadata: Metadata = { title: "Bank Soal per Level" };
export const instant = false;

/** Kebutuhan minimum per kategori per level: Full Test (komposisi standar) atau Mini Tryout kategori tunggal (10), mana yang lebih besar. */
function need(exam: "SKD" | "SKB", code: string) {
  const full = (FULL_COMPOSITION[exam] as Record<string, number>)[code] ?? 0;
  const mini = Math.max(0, ...MINI_KINDS.filter((m) => m.exam === exam).map((m) => m.composition[code] ?? 0));
  return Math.max(full, mini);
}

export default async function LevelStatsPage() {
  await requireAdmin("/admin/level");
  const [stats, usage] = await Promise.all([levelStats(), getLevelUsage()]);
  const get = (code: string, level: string) => stats.find((s) => s.code === code && s.level === level) ?? { published: 0, draft: 0 };
  const groups: { exam: "SKD" | "SKB"; codes: string[] }[] = [
    { exam: "SKD", codes: ["TWK", "TIU", "TKP"] },
    { exam: "SKB", codes: ["PEM", "DB", "JAR", "KEM", "ANA", "DAT"] },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Bank soal per level</h1>
        <p className="mt-1 text-sm text-slate-500">
          Jumlah soal tayang (aktif) dan draf per jenis ujian, kategori, dan level. Paket Full Test dan Mini Tryout hanya bisa aktif bila soal tayang mencukupi. Atur level tiap soal di{" "}
          <Link href="/admin/soal" className="font-semibold text-navy-700 underline">Bank Soal</Link>.
        </p>
      </div>
      {groups.map((g) => (
        <section key={g.exam} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <h2 className="border-b border-slate-200 px-5 py-4 font-semibold text-navy-900">{g.exam}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Kategori</th>
                  {EXAM_LEVELS.map((l) => <th key={l} className="px-4 py-3 text-right">{l.toUpperCase()} <span className="font-normal normal-case">(tayang / butuh, draf)</span></th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {g.codes.map((c) => (
                  <tr key={c}>
                    <td className="px-4 py-3 font-medium text-navy-900">{SUBJECT_SHORT[c as AnySubjectCode]} <span className="text-xs text-slate-400">{c}</span></td>
                    {EXAM_LEVELS.map((l) => {
                      const s = get(c, l);
                      const n = need(g.exam, c);
                      return (
                        <td key={l} className="px-4 py-3 text-right tabular-nums">
                          <span className={s.published >= n ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>{s.published}/{n}</span>
                          {s.draft > 0 && <span className="ml-2 text-xs text-slate-400">+{s.draft} draf</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-200 px-5 py-4 font-semibold text-navy-900">Pemakaian per jenis ujian, mode, dan level</h2>
        {usage.length === 0 ? <p className="px-5 py-8 text-sm text-slate-500">Belum ada sesi selesai.</p> : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Ujian</th><th className="px-4 py-3">Mode</th><th className="px-4 py-3">Level</th><th className="px-4 py-3 text-right">Sesi selesai</th><th className="px-4 py-3 text-right">Rata-rata capaian</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usage.map((u) => (
                <tr key={`${u.exam}${u.mode}${u.level}`}>
                  <td className="px-4 py-3">{u.exam}</td><td className="px-4 py-3">{u.mode === "mini" ? "Mini" : u.mode === "full" ? "Full" : "Latihan"}</td>
                  <td className="px-4 py-3">{u.level.toUpperCase()}</td><td className="px-4 py-3 text-right tabular-nums">{u.sessions}</td><td className="px-4 py-3 text-right tabular-nums">{u.avgPercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
