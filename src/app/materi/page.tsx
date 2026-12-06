import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { allMateri } from "@/content/materi";

export const metadata: Metadata = {
  title: "Materi Pembelajaran",
  description: "Ringkasan materi SKD (TWK, TIU, TKP) dan SKB Pranata Komputer Ahli beserta contoh soal dan latihan mandiri.",
};

export default function MateriPage() {
  const groups = [
    { title: "Materi SKD CPNS", note: "TWK, TIU, dan TKP.", items: allMateri.filter((m) => m.group === "SKD") },
    { title: "Materi SKB Pranata Komputer Ahli", note: "Enam kelompok kompetensi teknis.", items: allMateri.filter((m) => m.group === "SKB") },
  ];
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container className="max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Materi</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold text-navy-950 sm:text-4xl">
            <BookOpen className="h-8 w-8 text-gold-500" aria-hidden /> Materi pembelajaran
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Ringkasan konsep per topik, contoh soal dengan pembahasan, dan tautan latihan mandiri. Materi disusun untuk belajar, bukan salinan materi atau soal resmi.
          </p>
          {groups.map((g) => (
            <section key={g.title} className="mt-10">
              <h2 className="text-xl font-bold text-navy-900">{g.title}</h2>
              <p className="text-sm text-slate-500">{g.note}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((m) => (
                  <Link key={m.slug} id={m.slug} href={`/materi/${m.slug}`} className="group scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-navy-300">
                    <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-bold text-navy-700">{m.code}</span>
                    <h3 className="mt-3 font-semibold text-navy-950">{m.name}</h3>
                    <p className="mt-1 line-clamp-3 text-sm text-slate-600">{m.intro}</p>
                    <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-navy-700">
                      {m.topics.length} topik <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </p>
                  </Link>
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
