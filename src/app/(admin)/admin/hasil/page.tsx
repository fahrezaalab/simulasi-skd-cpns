import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { listAdminResults } from "@/lib/data/admin-stats";
import { requireAdmin } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Hasil Peserta" };
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const pill = (on: boolean) => cn("rounded-full border px-4 py-1.5 text-sm font-medium", on ? "border-navy-700 bg-navy-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-navy-300");

export default async function AdminResultsPage({ searchParams }: PageProps<"/admin/hasil">) {
  await requireAdmin("/admin/hasil");
  const sp = await searchParams;
  const category = sp.ujian === "skd" ? "SKD" : sp.ujian === "skb" ? "SKB" : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const rows = await listAdminResults({ category, q: q || undefined });
  const qs = (u?: string) => `?${new URLSearchParams({ ...(u ? { ujian: u } : {}), ...(q ? { q } : {}) }).toString()}`;
  const exportHref = `/admin/hasil/export${qs(category?.toLowerCase())}`;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Hasil peserta</h1>
          <p className="mt-1 text-sm text-slate-500">200 hasil terbaru. SKD dan SKB dapat difilter dan diekspor ke Excel.</p>
        </div>
        <a href={exportHref} className="inline-flex items-center gap-2 rounded-xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"><Download className="h-4 w-4" /> Ekspor Excel</a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/admin/hasil${qs()}`} className={pill(!category)}>Semua</Link>
        <Link href={`/admin/hasil${qs("skd")}`} className={pill(category === "SKD")}>SKD</Link>
        <Link href={`/admin/hasil${qs("skb")}`} className={pill(category === "SKB")}>SKB</Link>
        <form className="ml-auto flex gap-2" role="search">
          {category && <input type="hidden" name="ujian" value={category.toLowerCase()} />}
          <input name="q" defaultValue={q} placeholder="Cari nama atau email" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50">Cari</button>
        </form>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Peserta</th><th className="px-4 py-3">Paket</th><th className="px-4 py-3 text-right">B/S/K</th><th className="px-4 py-3 text-right">Skor</th><th className="px-4 py-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">Belum ada hasil.</td></tr>}
            {rows.map((r) => (
              <tr key={r.sessionId}>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{dateFmt.format(new Date(r.createdAt))}</td>
                <td className="px-4 py-3"><span className="font-medium text-navy-900">{r.name}</span><span className="block text-xs text-slate-500">{r.email}</span></td>
                <td className="px-4 py-3"><span className="mr-2 rounded bg-navy-50 px-1.5 py-0.5 text-[11px] font-bold text-navy-700">{r.category}</span>{r.package}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.correct}/{r.wrong}/{r.blank}</td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-navy-900">{r.total}{r.max ? `/${r.max}` : ""}{r.category === "SKD" && <span className="block text-[11px] font-normal text-slate-500">TWK {r.twk} · TIU {r.tiu} · TKP {r.tkp}</span>}</td>
                <td className="px-4 py-3">{r.isPassed === null ? <span className="text-xs text-slate-400">-</span> : r.isPassed ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Memenuhi</span> : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Belum memenuhi</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
