import type { Metadata } from "next";
import { connection } from "next/server";
import { Timer, Zap } from "lucide-react";
import { startExamAction } from "@/app/ujian/actions";
import { FormAlert } from "@/components/auth/FormFields";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { EXAM_LEVELS, LEVEL_INFO, MINI_KINDS } from "@/config/levels";
import { getMiniOptions } from "@/lib/data/levels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mini Tryout",
  description: "Latihan cepat dengan jumlah soal dan durasi singkat untuk SKD dan SKB Pranata Komputer Ahli, tersedia pada level EASY, NORMAL, dan MASTER.",
};
export const instant = false;

const TONE = { easy: "bg-emerald-600 hover:bg-emerald-700", normal: "bg-navy-700 hover:bg-navy-800", master: "bg-gold-500 text-navy-950 hover:bg-gold-400" } as const;

export default async function MiniPage({ searchParams }: PageProps<"/mini">) {
  await connection();
  const sp = await searchParams;
  const options = await getMiniOptions();
  const sections = [
    { exam: "SKD" as const, title: "Mini Tryout SKD" },
    { exam: "SKB" as const, title: "Mini Tryout SKB Pranata Komputer Ahli" },
  ];
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container className="max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Mini Tryout</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold text-navy-950 sm:text-4xl">
            <Zap className="h-8 w-8 text-gold-500" aria-hidden /> Latihan cepat
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
            <span>Soal pilihan ganda A-E</span>
            <span className="inline-flex items-center gap-1">
              <Timer className="h-4 w-4" aria-hidden /> Durasi singkat per kategori
            </span>
            <span>Pembahasan setelah selesai</span>
          </p>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Soal dipilih acak dari bank soal pada level yang kamu pilih. Hasil Mini Tryout bukan penentu lulus passing grade.
          </p>
          {typeof sp.pesan === "string" && (
            <div className="mt-4">
              <FormAlert type="error">{sp.pesan}</FormAlert>
            </div>
          )}

          {sections.map((sec) => (
            <section key={sec.exam} className="mt-10">
              <h2 className="text-xl font-bold text-navy-900">{sec.title}</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {MINI_KINDS.filter((m) => m.exam === sec.exam).map((m) => (
                  <div key={m.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="font-semibold text-navy-950">{m.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {(() => {
                        const o0 = options.find((x) => x.kindSlug === m.slug);
                        const comp = o0?.composition ?? m.composition;
                        return `${o0?.questions ?? 10} soal · ${o0?.minutes ?? 12} menit · ${Object.entries(comp).filter(([, n]) => n > 0).map(([c, n]) => `${c} ${n}`).join(" · ")}`;
                      })()}
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {EXAM_LEVELS.map((lv) => {
                        const o = options.find((x) => x.kindSlug === m.slug && x.level === lv);
                        const on = Boolean(o?.active);
                        return (
                          <form key={lv} action={startExamAction}>
                            <input type="hidden" name="slug" value={`mini-${m.slug}-${lv}`} />
                            <button
                              type="submit"
                              disabled={!on}
                              title={on ? LEVEL_INFO[lv].title : (o?.shortage ?? "Belum tersedia")}
                              className={cn(
                                "w-full rounded-xl px-2 py-2.5 text-xs font-extrabold text-white transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500",
                                on && TONE[lv],
                              )}
                            >
                              {LEVEL_INFO[lv].label}
                            </button>
                          </form>
                        );
                      })}
                    </div>
                    {EXAM_LEVELS.some((lv) => !options.find((x) => x.kindSlug === m.slug && x.level === lv)?.active) && (
                      <p className="mt-2 text-[11px] text-amber-700">Level yang abu-abu belum tersedia karena soalnya belum cukup.</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </Container>
      </main>
      <Footer />
    </>
  );
}
