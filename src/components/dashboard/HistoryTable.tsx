import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { ExamHistoryItem } from "@/lib/data/dashboard";

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export function HistoryTable({ items }: { items: ExamHistoryItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-600">
          <ClipboardList className="h-6 w-6" />
        </span>
        <p className="mt-4 font-semibold text-navy-900">Belum ada riwayat ujian</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">Hasil setiap simulasi yang kamu kerjakan akan muncul di sini.</p>
        <ButtonLink href="/paket" size="sm" className="mt-5">
          Mulai Simulasi
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Tanggal</th>
            <th className="px-5 py-3 font-semibold">Paket</th>
            <th className="px-5 py-3 text-right font-semibold">TWK</th>
            <th className="px-5 py-3 text-right font-semibold">TIU</th>
            <th className="px-5 py-3 text-right font-semibold">TKP</th>
            <th className="px-5 py-3 text-right font-semibold">Total</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold"><span className="sr-only">Detail</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((h) => (
            <tr key={h.id} className="hover:bg-slate-50/60">
              <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{dateFmt.format(new Date(h.date))}</td>
              <td className="whitespace-nowrap px-5 py-3.5 font-medium text-navy-900">{h.packageName}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.twk}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.tiu}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.tkp}</td>
              <td className="px-5 py-3.5 text-right font-bold tabular-nums text-navy-900">{h.total}</td>
              <td className="px-5 py-3.5">
                {h.isPassed === null ? (
                  <span className="text-xs text-slate-400">-</span>
                ) : h.isPassed ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Memenuhi</span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Belum memenuhi</span>
                )}
              </td>
              <td className="px-5 py-3.5 text-right">
                <Link href={`/hasil/${h.id}`} className="text-sm font-semibold text-navy-700 hover:text-navy-900">
                  Detail
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
