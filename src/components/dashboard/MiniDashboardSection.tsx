import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { LEVEL_INFO } from "@/config/levels";
import type { MiniDashboard } from "@/lib/data/mini";

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export function MiniDashboardSection({ data }: { data: MiniDashboard }) {
  return (
    <section className="space-y-4" aria-label="Mini Tryout">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Mini selesai", String(data.total)], ["Rata-rata capaian", data.avgPercent === null ? "–" : `${data.avgPercent}%`], ["Capaian terbaik", data.bestPercent === null ? "–" : `${data.bestPercent}%`]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{l}</p>
            <p className="mt-1 text-3xl font-extrabold text-navy-950">{v}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-navy-900">Riwayat Mini Tryout</h2>
          <ButtonLink href="/mini" size="sm">Mulai Mini Tryout</ButtonLink>
        </div>
        {data.history.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">Belum ada Mini Tryout. Latihan cepat dengan soal dan durasi singkat.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.history.map((h) => (
              <li key={h.sessionId} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-navy-900">{h.packageName}</p>
                  <p className="text-xs text-slate-500">{h.exam} · {h.level ? LEVEL_INFO[h.level].label : "Campuran"} · {dateFmt.format(new Date(h.date))}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold tabular-nums">{h.score}/{h.max} ({h.percent}%)</span>
                  <Link href={`/hasil/${h.sessionId}`} className="font-semibold text-navy-700 hover:underline">Detail</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
