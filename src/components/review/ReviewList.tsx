"use client";

import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, CircleDashed, Flag, Lightbulb, MinusCircle, XCircle } from "lucide-react";
import type { ReviewItem, ReviewStatus } from "@/lib/review/types";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D", "E"];

const STATUS: Record<ReviewStatus, { label: string; badge: string; dot: string; icon: typeof CheckCircle2 }> = {
  benar: { label: "Benar", badge: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500 text-white border-emerald-500", icon: CheckCircle2 },
  salah: { label: "Salah", badge: "bg-red-50 text-red-700", dot: "bg-red-500 text-white border-red-500", icon: XCircle },
  sebagian: { label: "Sebagian", badge: "bg-amber-50 text-amber-700", dot: "bg-amber-400 text-navy-950 border-amber-400", icon: MinusCircle },
  kosong: { label: "Kosong", badge: "bg-slate-100 text-slate-600", dot: "bg-white text-slate-600 border-slate-300", icon: CircleDashed },
};

type Filter = "semua" | ReviewStatus | "ragu";

/** Daftar pembahasan dengan filter dan navigasi nomor. Tidak bergantung pada jenis ujian. */
export function ReviewList({ items }: { items: ReviewItem[] }) {
  const [filter, setFilter] = useState<Filter>("semua");

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { semua: items.length, benar: 0, salah: 0, sebagian: 0, kosong: 0, ragu: 0 };
    for (const it of items) {
      c[it.status]++;
      if (it.doubtful) c.ragu++;
    }
    return c;
  }, [items]);

  const shown = items.filter((it) => (filter === "semua" ? true : filter === "ragu" ? it.doubtful : it.status === filter));
  const filters: { key: Filter; label: string }[] = [
    { key: "semua", label: "Semua" },
    { key: "benar", label: "Benar" },
    { key: "salah", label: "Salah" },
    ...(counts.sebagian > 0 ? [{ key: "sebagian" as Filter, label: "Sebagian" }] : []),
    { key: "kosong", label: "Kosong" },
    { key: "ragu", label: "Ragu-ragu" },
  ];

  return (
    <div className="space-y-6">
      <nav aria-label="Nomor soal" className="rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
        <div className="grid grid-cols-8 gap-2 sm:grid-cols-10 lg:grid-cols-[repeat(16,minmax(0,1fr))]">
          {items.map((it) => (
            <a
              key={it.questionId}
              href={`#soal-${it.number}`}
              aria-label={`Soal ${it.number}, ${STATUS[it.status].label}`}
              className={cn("flex h-9 items-center justify-center rounded-lg border text-xs font-semibold", STATUS[it.status].dot)}
            >
              {it.number}
            </a>
          ))}
        </div>
      </nav>

      <div className="flex flex-wrap gap-2 print:hidden" role="group" aria-label="Filter pembahasan">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              filter === f.key ? "border-navy-700 bg-navy-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-navy-50",
            )}
          >
            {f.label} <span className="opacity-70">({counts[f.key]})</span>
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">Tidak ada soal pada filter ini.</p>}

      {shown.map((it) => {
        const st = STATUS[it.status];
        const Icon = st.icon;
        return (
          <article key={it.questionId} id={`soal-${it.number}`} className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 print:break-inside-avoid">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-navy-950">Soal {it.number}</span>
                <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">{it.subject}</span>
                {it.topic && <span className="text-xs text-slate-500">{it.topic}</span>}
                {it.doubtful && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-600">
                    <Flag className="h-3 w-3" /> Ragu-ragu
                  </span>
                )}
              </div>
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", st.badge)}>
                <Icon className="h-3.5 w-3.5" aria-hidden /> {st.label} · {it.earned}/{it.maxPoints} poin
              </span>
            </header>

            <div className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-900">{it.body}</div>
            {it.imageId && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/media/${it.imageId}`} alt={`Gambar pendukung soal ${it.number}`} className="mt-3 max-h-72 rounded-xl border border-slate-200 object-contain" />
            )}

            <ul className="mt-4 space-y-2">
              {it.options.map((o, i) => {
                const isKey = it.weighted ? o.weight === it.maxPoints : o.isCorrect;
                return (
                  <li
                    key={o.id}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-sm",
                      isKey ? "border-emerald-300 bg-emerald-50/60" : o.isChosen ? "border-red-300 bg-red-50/60" : "border-slate-200",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={cn("mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold", isKey ? "border-emerald-600 bg-emerald-600 text-white" : o.isChosen ? "border-red-500 bg-red-500 text-white" : "border-slate-300 text-slate-600")}>
                        {LETTERS[i]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-slate-800">{o.body}</p>
                        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-semibold">
                          {isKey && <span className="text-emerald-700">{it.weighted ? "Pilihan terbaik" : "Kunci jawaban"}</span>}
                          {o.isChosen && <span className={isKey ? "text-emerald-700" : "text-red-700"}>Jawabanmu</span>}
                          {it.weighted && <span className="text-slate-500">Bobot {o.weight}</span>}
                        </p>
                        {o.reason && <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{o.reason}</p>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {it.status === "kosong" && <p className="mt-3 text-sm text-slate-500">Kamu tidak menjawab soal ini.</p>}

            {(it.explanation || it.tips || it.extras.length > 0) && (
              <div className="mt-4 space-y-3">
                {it.explanation && (
                  <section className="rounded-xl bg-navy-50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900"><BookOpen className="h-4 w-4" aria-hidden /> Pembahasan</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">{it.explanation}</p>
                  </section>
                )}
                {it.extras.map((x) => (
                  <section key={x.label} className="rounded-xl bg-slate-50 p-4">
                    <h3 className="text-sm font-bold text-navy-900">{x.label}</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">{x.text}</p>
                  </section>
                ))}
                {it.tips && (
                  <section className="rounded-xl bg-gold-50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900"><Lightbulb className="h-4 w-4 text-gold-600" aria-hidden /> Tips</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">{it.tips}</p>
                  </section>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
