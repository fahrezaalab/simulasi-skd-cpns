import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { allMateri, getMateri } from "@/content/materi";

export function generateStaticParams() {
  return allMateri.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/materi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = getMateri(slug);
  return { title: m ? `Materi ${m.name}` : "Materi" };
}

const LETTERS = ["A", "B", "C", "D", "E"];

export default async function MateriDetailPage({ params }: PageProps<"/materi/[slug]">) {
  const { slug } = await params;
  const m = getMateri(slug);
  if (!m) notFound();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container className="max-w-4xl">
          <Link href="/materi" className="inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> Semua materi
          </Link>
          <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-gold-600">{m.group === "SKB" ? "SKB Pranata Komputer Ahli" : "SKD CPNS"}</p>
          <h1 className="mt-1 text-3xl font-bold text-navy-950 sm:text-4xl">{m.name}</h1>
          <p className="mt-3 text-slate-600">{m.intro}</p>

          <nav aria-label="Daftar topik" className="mt-6 flex flex-wrap gap-2">
            {m.topics.map((tp) => (
              <a key={tp.slug} href={`#${tp.slug}`} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-navy-300">
                {tp.name}
              </a>
            ))}
          </nav>

          <section className="mt-8 rounded-2xl border border-gold-200 bg-gold-50/60 p-5">
            <h2 className="flex items-center gap-2 font-bold text-navy-950"><Lightbulb className="h-5 w-5 text-gold-600" aria-hidden /> Strategi belajar</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {m.tips.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </section>

          <div className="mt-8 space-y-4">
            {m.topics.map((tp) => (
              <article key={tp.slug} id={tp.slug} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h2 className="text-lg font-bold text-navy-950">{tp.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{tp.summary}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {tp.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </article>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-bold text-navy-950">Contoh soal</h2>
            <p className="text-sm text-slate-500">Contoh khusus halaman materi, terpisah dari bank soal ujian. Coba jawab dulu sebelum membuka pembahasan.</p>
            <div className="mt-4 space-y-4">
              {m.examples.map((ex, i) => (
                <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <p className="font-medium text-navy-950">{i + 1}. {ex.q}</p>
                  <ol className="mt-3 space-y-1.5 text-sm text-slate-700">
                    {ex.options.map((o, j) => <li key={j}><span className="font-semibold text-navy-800">{LETTERS[j]}.</span> {o}</li>)}
                  </ol>
                  <details className="mt-4 rounded-xl bg-navy-50 p-3 text-sm">
                    <summary className="cursor-pointer font-semibold text-navy-800">Lihat jawaban dan pembahasan</summary>
                    <p className="mt-2 text-slate-700"><strong>Jawaban: {LETTERS[ex.key]}.</strong> {ex.explain}</p>
                  </details>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white">
            <div>
              <h2 className="font-bold">Siap berlatih mandiri?</h2>
              <p className="mt-1 text-sm text-navy-100">Kerjakan paket latihan, lalu lihat pembahasan setelah selesai.</p>
            </div>
            <ButtonLink href={m.practice.href} variant="gold">{m.practice.label}</ButtonLink>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
