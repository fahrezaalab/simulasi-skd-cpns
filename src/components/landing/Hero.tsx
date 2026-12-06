import { ArrowRight, BookOpen, CheckCircle2, Clock4, Flag } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ScorePreviewChart } from "./ScorePreviewChart";

const highlights = ["110 soal sesuai komposisi SKD", "Timer & autosave", "Pembahasan tiap soal"];

/** Mock panel nomor soal (ilustrasi tampilan CAT). */
const panel = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const state = [3, 9, 14].includes(n) ? "ragu" : n <= 12 && n !== 7 ? "jawab" : n === 13 ? "aktif" : "kosong";
  return { n, state };
});

const stateClass: Record<string, string> = {
  jawab: "bg-navy-600 text-white",
  ragu: "bg-gold-300 text-navy-950",
  aktif: "bg-white text-navy-800 ring-2 ring-navy-600",
  kosong: "bg-slate-100 text-slate-500",
};

export function Hero() {
  return (
    <section id="beranda" className="relative overflow-hidden bg-linear-to-b from-navy-50 via-white to-white">
      {/* dekorasi latar */}
      <div aria-hidden className="pointer-events-none absolute -top-40 right-0 h-112 w-md rounded-full bg-navy-200/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-24 top-48 h-72 w-72 rounded-full bg-gold-200/40 blur-3xl" />

      <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-600">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
            Simulasi SKD berbasis CAT
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-navy-950 sm:text-5xl lg:text-[3.4rem]">
            Persiapkan Dirimu Menuju <span className="text-navy-600">CPNS</span>{" "}
            <span className="relative whitespace-nowrap text-gold-500">
              2027
              <svg aria-hidden viewBox="0 0 120 12" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none">
                <path d="M2 9C30 3 90 3 118 8" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Latih Tes Wawasan Kebangsaan, Tes Intelegensia Umum, dan Tes Karakteristik Pribadi dalam simulasi yang
            dirancang menyerupai suasana ujian CAT. Dapatkan skor instan, pembahasan lengkap, dan pantau
            perkembanganmu.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/paket" variant="primary" size="lg">
              Mulai Simulasi <ArrowRight className="h-5 w-5" />
            </ButtonLink>
            <ButtonLink href="/materi" variant="outline" size="lg">
              <BookOpen className="h-5 w-5" /> Pelajari Materi
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-navy-500" /> {h}
              </li>
            ))}
          </ul>
        </div>

        {/* Ilustrasi antarmuka */}
        <div className="relative animate-fade-up [animation-delay:150ms]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-navy-900/10 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Simulasi SKD Full Test</p>
                <p className="text-sm font-bold text-navy-900">Soal 13 dari 110 · TWK</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 font-mono text-sm font-semibold text-white">
                <Clock4 className="h-4 w-4 text-gold-300" /> 01:12:45
              </div>
            </div>

            <div className="mt-4 grid grid-cols-10 gap-1.5">
              {panel.map(({ n, state }) => (
                <span
                  key={n}
                  className={`flex aspect-square items-center justify-center rounded-md text-[11px] font-semibold ${stateClass[state]}`}
                >
                  {n}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-navy-600" />Dijawab</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-gold-300" />Ragu-ragu</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-slate-200" />Belum dijawab</span>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-navy-900">Perkembangan nilai</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">+94 poin</span>
              </div>
              <ScorePreviewChart />
            </div>
          </div>

          <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-100 text-gold-600">
              <Flag className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-slate-500">Skor terakhir</p>
              <p className="text-sm font-bold text-navy-900">436 / 550</p>
            </div>
          </div>
          <p className="mt-8 text-center text-[11px] text-slate-400 sm:mt-9">Ilustrasi tampilan, data contoh.</p>
        </div>
      </Container>
    </section>
  );
}
