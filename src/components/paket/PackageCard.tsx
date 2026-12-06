import Link from "next/link";
import { Clock, FileQuestion, Gauge } from "lucide-react";
import { SKB_CODES, SKD_CODES, SUBJECT_SHORT, DIFFICULTY_LABEL, levelLabel } from "@/config/categories";
import { activeTotal, type PackageRow } from "@/lib/data/packages";
import { kindLabel } from "@/lib/validation/package";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const DIFF: Record<string, string> = {
  mudah: "bg-emerald-50 text-emerald-700",
  sedang: "bg-amber-50 text-amber-700",
  sulit: "bg-red-50 text-red-700",
};

export const totalQuestions = activeTotal;

/** Komposisi soal per subtes/kelompok, mis. "TWK 30 · TIU 35 · TKP 45". */
export function composition(p: Pick<PackageRow, "counts">) {
  return [...SKD_CODES, ...SKB_CODES]
    .filter((c) => (p.counts[c] ?? 0) > 0)
    .map((c) => `${SUBJECT_SHORT[c]} ${p.counts[c]}`)
    .join(" · ");
}

export function PackageCard({ p }: { p: PackageRow }) {
  const total = totalQuestions(p);
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700">{kindLabel(p.kind)}</span>
        {p.level && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{levelLabel(p.level)}</span>}
        {p.difficulty && <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", DIFF[p.difficulty])}>{DIFFICULTY_LABEL[p.difficulty]}</span>}
      </div>
      <h2 className="mt-3 text-lg font-bold text-navy-950">{p.name}</h2>
      {p.description && <p className="mt-1.5 line-clamp-3 text-sm text-slate-600">{p.description}</p>}

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-slate-700">
          <FileQuestion className="h-4 w-4 text-navy-500" aria-hidden />
          <dt className="sr-only">Jumlah soal</dt>
          <dd>{total} soal</dd>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <Clock className="h-4 w-4 text-navy-500" aria-hidden />
          <dt className="sr-only">Durasi</dt>
          <dd>{p.durationMinutes} menit</dd>
        </div>
        <div className="col-span-2 flex items-center gap-2 text-slate-600">
          <Gauge className="h-4 w-4 text-navy-500" aria-hidden />
          <dd>
            {composition(p)}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex-1" />
      <Link href={`/paket/${p.slug}`} className={buttonClasses("primary", "md", "w-full")}>
        Lihat &amp; Mulai
      </Link>
    </article>
  );
}
