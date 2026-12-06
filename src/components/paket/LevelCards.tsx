import Link from "next/link";
import { Lock } from "lucide-react";
import { LEVEL_INFO } from "@/config/levels";
import type { LevelPackage } from "@/lib/data/levels";
import { cn } from "@/lib/utils";

const TONE = {
  emerald: { ring: "border-emerald-200 hover:border-emerald-400", chip: "bg-emerald-50 text-emerald-700" },
  navy: { ring: "border-navy-200 hover:border-navy-400", chip: "bg-navy-50 text-navy-700" },
  gold: { ring: "border-gold-300 hover:border-gold-500", chip: "bg-gold-100 text-gold-700" },
} as const;

/** Tiga kartu Full Test per level. Level yang soalnya belum cukup tampil terkunci dengan alasannya. */
export function LevelCards({ exam, packages }: { exam: "SKD" | "SKB"; packages: LevelPackage[] }) {
  const meta = exam === "SKD" ? "110 soal · 100 menit" : "80 soal · 90 menit";
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {packages.map((p) => {
        const info = LEVEL_INFO[p.level];
        const tone = TONE[info.tone as keyof typeof TONE];
        const body = (
          <>
            <div className="flex items-center justify-between">
              <span className={cn("rounded-full px-3 py-1 text-xs font-extrabold tracking-wide", tone.chip)}>{info.label}</span>
              {!p.active && <Lock className="h-4 w-4 text-slate-400" aria-label="Belum tersedia" />}
            </div>
            <h3 className="mt-3 font-bold text-navy-950">{info.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{info.tagline}</p>
            <p className="mt-2 text-xs text-slate-500">{exam === "SKD" ? info.skd : info.skb}</p>
            <p className="mt-3 text-sm font-semibold text-navy-800">{meta}</p>
            {!p.active && <p className="mt-2 text-xs font-medium text-amber-700">Segera hadir. {p.shortage}</p>}
          </>
        );
        return p.active ? (
          <Link key={p.slug} href={`/paket/${p.slug}`} className={cn("block rounded-2xl border bg-white p-5 shadow-sm transition-colors", tone.ring)}>{body}</Link>
        ) : (
          <div key={p.slug} aria-disabled className="rounded-2xl border border-slate-200 bg-slate-50 p-5 opacity-80">{body}</div>
        );
      })}
    </div>
  );
}
