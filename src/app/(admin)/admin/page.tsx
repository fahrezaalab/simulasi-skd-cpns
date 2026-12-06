import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, ClipboardCheck, Library, Users } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { getAdminStats } from "@/lib/data/admin-stats";

export const metadata: Metadata = { title: "Dashboard Admin" };
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const dayFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function AdminHome() {
  const s = await getAdminStats();
  const maxDay = Math.max(1, ...s.daily.map((d) => d.skd + d.skb));
  const skdQuestions = s.bank.filter((b) => b.categoryCode === "SKD").reduce((a, b) => a + b.questions, 0);
  const skbQuestions = s.bank.filter((b) => b.categoryCode === "SKB").reduce((a, b) => a + b.questions, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Dashboard Admin</h1>
        <p className="mt-1 text-sm text-slate-500">Ringkasan penggunaan platform. Data SKD dan SKB ditampilkan terpisah.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
        <StatCard icon={Users} label="Pengguna" value={String(s.users.total)} caption={`${s.users.active} aktif · ${s.users.admins} admin · +${s.users.newThisWeek} minggu ini`} />
        <StatCard icon={ClipboardCheck} label="Ujian selesai" value={String(s.exams.finished)} caption={`${s.exams.running} sedang berlangsung`} accent="gold" />
        <StatCard icon={BarChart3} label="Hasil SKD / SKB" value={`${s.results.skd} / ${s.results.skb}`} caption="Jumlah hasil tersimpan" accent="emerald" />
        <StatCard icon={Library} label="Bank soal aktif" value={String(skdQuestions + skbQuestions)} caption={`SKD ${skdQuestions} · SKB ${skbQuestions} · ${s.packages.active}/${s.packages.total} paket aktif`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy-900">Ujian selesai 14 hari terakhir</h2>
            <span className="flex gap-3 text-xs text-slate-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-navy-700" />SKD</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-gold-500" />SKB</span></span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-1.5" role="img" aria-label="Grafik batang ujian selesai per hari">
            {s.daily.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center justify-end" title={`${dayFmt.format(new Date(d.day))}: SKD ${d.skd}, SKB ${d.skb}`}>
                <div className="flex w-full flex-col justify-end overflow-hidden rounded-t" style={{ height: `${((d.skd + d.skb) / maxDay) * 100}%` }}>
                  <div className="bg-gold-500" style={{ flexGrow: d.skb }} />
                  <div className="bg-navy-700" style={{ flexGrow: d.skd }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400"><span>{dayFmt.format(new Date(s.daily[0].day))}</span><span>{dayFmt.format(new Date(s.daily[s.daily.length - 1].day))}</span></div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-navy-900">Soal aktif per kelompok</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {s.bank.map((b) => (
              <li key={b.code} className="flex items-center justify-between gap-2 py-2">
                <span className="flex items-center gap-2 text-slate-700"><span className="rounded bg-navy-50 px-1.5 py-0.5 text-[11px] font-bold text-navy-700">{b.code}</span><span className="line-clamp-1">{b.name}</span></span>
                <span className="font-semibold tabular-nums text-navy-900">{b.questions}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-navy-900">Hasil terbaru</h2>
          <Link href="/admin/hasil" className="text-sm font-semibold text-navy-700 hover:text-navy-900">Lihat semua</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              {s.recent.length === 0 && <tr><td className="px-5 py-8 text-center text-slate-500">Belum ada hasil ujian.</td></tr>}
              {s.recent.map((r) => (
                <tr key={r.sessionId}>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{dateFmt.format(new Date(r.createdAt))}</td>
                  <td className="px-5 py-3"><span className="font-medium text-navy-900">{r.name}</span><span className="block text-xs text-slate-500">{r.email}</span></td>
                  <td className="px-5 py-3"><span className="mr-2 rounded bg-navy-50 px-1.5 py-0.5 text-[11px] font-bold text-navy-700">{r.category}</span>{r.package}</td>
                  <td className="px-5 py-3 text-right font-bold tabular-nums text-navy-900">{r.total}{r.max ? `/${r.max}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
