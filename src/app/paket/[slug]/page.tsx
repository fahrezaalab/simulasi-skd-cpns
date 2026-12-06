import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AlertCircle, ArrowLeft, Clock, FileQuestion, Lock, Shuffle } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { totalQuestions } from "@/components/paket/PackageCard";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getCurrentUser } from "@/lib/auth/session";
import { startExamAction } from "@/app/ujian/actions";
import { findRunningSessionId } from "@/lib/exam/engine";
import { getPackageBySlug } from "@/lib/data/packages";
import { kindLabel } from "@/lib/validation/package";
import { DIFFICULTY_LABEL, SKB_CODES, SKD_CODES, SUBJECT_NAMES, levelLabel } from "@/config/categories";

export const metadata: Metadata = { title: "Detail Paket" };
export const instant = false;

export default async function PackageDetailPage({ params, searchParams }: PageProps<"/paket/[slug]">) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;
  const pesan = typeof sp.pesan === "string" ? sp.pesan.slice(0, 200) : null;
  const [pkg, user] = await Promise.all([getPackageBySlug(slug, { onlyActive: true }), getCurrentUser()]);
  if (!pkg || totalQuestions(pkg) === 0) notFound();
  const running = user ? await findRunningSessionId(user.id, pkg.id) : null;
  const total = totalQuestions(pkg);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container className="max-w-3xl">
          <Link href="/paket" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
            <ArrowLeft className="h-4 w-4" /> Semua paket
          </Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-gold-600">{kindLabel(pkg.kind)}</p>
          <h1 className="mt-1 text-3xl font-bold text-navy-950">{pkg.name}</h1>
          <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-navy-50 px-2.5 py-1 text-navy-700">{pkg.categoryCode === "SKB" ? "SKB Pranata Komputer Ahli" : "SKD CPNS"}</span>
            {levelLabel(pkg.level) && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">{levelLabel(pkg.level)}</span>}
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">{pkg.difficulty ? DIFFICULTY_LABEL[pkg.difficulty] : "Campuran"}</span>
          </p>
          {pkg.description && <p className="mt-3 text-slate-600">{pkg.description}</p>}

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <FileQuestion className="h-5 w-5 text-navy-500" aria-hidden />
              <p className="mt-2 text-2xl font-extrabold text-navy-950">{total}</p>
              <p className="text-sm text-slate-500">soal</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <Clock className="h-5 w-5 text-navy-500" aria-hidden />
              <p className="mt-2 text-2xl font-extrabold text-navy-950">{pkg.durationMinutes}</p>
              <p className="text-sm text-slate-500">menit</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <Shuffle className="h-5 w-5 text-navy-500" aria-hidden />
              <p className="mt-2 text-sm font-semibold text-navy-950">{pkg.shuffleQuestions ? "Soal diacak" : "Urutan soal tetap"}</p>
              <p className="text-sm text-slate-500">{pkg.shuffleOptions ? "Pilihan diacak" : "Pilihan tetap"}</p>
            </div>
          </div>

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-navy-950">Komposisi soal</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {([...SKD_CODES, ...SKB_CODES] as const).map((c) =>
                (pkg.counts[c] ?? 0) > 0 ? (
                  <li key={c} className="flex justify-between gap-3 border-b border-slate-100 pb-2 last:border-0">
                    <span>{SUBJECT_NAMES[c]}{c === "TWK" || c === "TIU" || c === "TKP" ? ` (${c})` : ""}</span>
                    <strong className="shrink-0">{pkg.counts[c]} soal</strong>
                  </li>
                ) : null,
              )}
            </ul>
          </section>

          <section className="mt-6 rounded-2xl border border-gold-200 bg-gold-50 p-5 text-sm text-slate-700">
            <h2 className="flex items-center gap-2 font-bold text-navy-950">
              <AlertCircle className="h-4 w-4 text-gold-600" aria-hidden /> Sebelum mulai
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Timer berjalan dari server, jadi menutup halaman tidak menghentikan waktu.</li>
              {pkg.categoryCode === "SKB" ? <li>Jawaban benar bernilai 5, salah dan kosong bernilai 0 (bobot dapat diatur administrator).</li> : <li>TWK dan TIU: jawaban benar bernilai 5. TKP: setiap pilihan bernilai 1 sampai 5.</li>}
              <li>Kunci jawaban dan pembahasan baru tampil setelah ujian selesai.</li>
            </ul>
          </section>

          <div className="mt-8">
            {pesan && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{pesan}</p>}
            {user ? (
              <form action={startExamAction}>
                <input type="hidden" name="slug" value={pkg.slug} />
                <button type="submit" className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
                  {running ? "Lanjutkan Ujian" : "Mulai Simulasi"}
                </button>
              </form>
            ) : (
              <Link href={`/login?next=${encodeURIComponent(`/paket/${pkg.slug}`)}`} className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
                <Lock className="h-4 w-4" /> Masuk untuk memulai
              </Link>
            )}
            {running && <p className="mt-2 text-sm text-slate-500">Anda punya ujian yang sedang berjalan untuk paket ini. Waktu tetap berjalan.</p>}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
