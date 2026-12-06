import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { SkbHistoryItem } from "@/lib/data/dashboard";

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export function SkbHistoryTable({ items }: { items: SkbHistoryItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-600">
          <ClipboardList className="h-6 w-6" />
        </span>
        <p className="mt-4 font-semibold text-navy-900">Belum ada riwayat SKB</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">Hasil simulasi SKB Pranata Komputer Ahli akan muncul di sini, terpisah dari SKD.</p>
        <ButtonLink href="/paket?ujian=skb" size="sm" className="mt-5">Mulai SKB</ButtonLink>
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
            <th className="px-5 py-3 text-right font-semibold">Benar</th>
            <th className="px-5 py-3 text-right font-semibold">Salah</th>
            <th className="px-5 py-3 text-right font-semibold">Kosong</th>
            <th className="px-5 py-3 text-right font-semibold">Skor</th>
            <th className="px-5 py-3 text-right font-semibold">%</th>
            <th className="px-5 py-3"><span className="sr-only">Detail</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((h) => (
            <tr key={h.id} className="hover:bg-slate-50/60">
              <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{dateFmt.format(new Date(h.date))}</td>
              <td className="whitespace-nowrap px-5 py-3.5 font-medium text-navy-900">{h.packageName}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.correct}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.wrong}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.blank}</td>
              <td className="px-5 py-3.5 text-right font-bold tabular-nums text-navy-900">{h.total}/{h.max}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{h.percent}%</td>
              <td className="px-5 py-3.5 text-right">
                <Link href={`/hasil/${h.id}`} className="text-sm font-semibold text-navy-700 hover:text-navy-900">Detail</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
