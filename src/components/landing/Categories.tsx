import { ArrowRight, Timer } from "lucide-react";
import Link from "next/link";
import { categories } from "@/data/landing";
import { examDefaults } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Categories() {
  const total = categories.reduce((sum, c) => sum + c.questions, 0);

  return (
    <section id="kategori" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Kategori Ujian"
          title="Tiga subtes Seleksi Kompetensi Dasar"
          description="Simulasi mengikuti struktur SKD: total soal dan durasi sebagai konfigurasi awal yang dapat disesuaikan dengan ketentuan resmi."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {categories.map((c) => (
            <article
              key={c.code}
              id={c.code.toLowerCase()}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`bg-linear-to-br ${c.accent} p-6 text-white`}>
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-extrabold tracking-tight">{c.code}</span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{c.questions} soal</span>
                </div>
                <h3 className="mt-2 font-semibold">{c.name}</h3>
                <p className="mt-1 text-xs text-white/80">{c.scoring}</p>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-sm leading-relaxed text-slate-600">{c.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {c.topics.map((t) => (
                    <li key={t} className="rounded-md bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700">
                      {t}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/materi/${c.code.toLowerCase()}`}
                  className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold text-navy-700 group-hover:text-navy-900"
                >
                  Pelajari materi {c.code} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 py-5 text-center sm:flex-row sm:gap-6">
          <p className="text-sm text-navy-800">
            <strong>Total {total} soal</strong> dalam satu simulasi penuh
          </p>
          <span className="hidden h-4 w-px bg-navy-200 sm:block" />
          <p className="flex items-center gap-1.5 text-sm text-navy-800">
            <Timer className="h-4 w-4 text-gold-500" /> Durasi awal <strong>{examDefaults.durationMinutes} menit</strong>
          </p>
          <span className="hidden h-4 w-px bg-navy-200 sm:block" />
          <p className="text-sm text-slate-600">Passing grade mengikuti ketentuan resmi yang berlaku</p>
        </div>
      </Container>
    </section>
  );
}
