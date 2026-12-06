import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PackageCard, totalQuestions } from "@/components/paket/PackageCard";
import { Container } from "@/components/ui/Container";
import { LevelCards } from "@/components/paket/LevelCards";
import { getLevelPackages } from "@/lib/data/levels";
import { listPackages } from "@/lib/data/packages";
import { cn } from "@/lib/utils";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Paket Simulasi",
  description: "Pilih paket simulasi SKD CPNS lengkap atau latihan per kategori TWK, TIU, dan TKP.",
};
export const instant = false;

const SKD_FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "full", label: "Simulasi Lengkap" },
  { key: "twk", label: "TWK" },
  { key: "tiu", label: "TIU" },
  { key: "tkp", label: "TKP" },
  { key: "lainnya", label: "Lainnya" },
] as const;
const SKB_FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "skb_full", label: "Full Test" },
  { key: "skb_latihan", label: "Latihan per kelompok" },
] as const;
const DIFFS = [
  { key: "semua", label: "Semua tingkat" },
  { key: "mudah", label: "Mudah" },
  { key: "sedang", label: "Menengah" },
  { key: "sulit", label: "Sulit" },
  { key: "campuran", label: "Campuran" },
] as const;

export default async function PackagesPage({ searchParams }: PageProps<"/paket">) {
  await connection();
  const sp = await searchParams;
  const ujian = sp.ujian === "skb" ? "skb" : "skd";
  const FILTERS = ujian === "skb" ? SKB_FILTERS : SKD_FILTERS;
  const raw = typeof sp.kategori === "string" ? sp.kategori : "semua";
  const active = FILTERS.some((f) => f.key === raw) ? raw : "semua";
  const rawDiff = typeof sp.kesulitan === "string" ? sp.kesulitan : "semua";
  const diff = ujian === "skb" && DIFFS.some((d) => d.key === rawDiff) ? rawDiff : "semua";

  const [levelPackages, listedBase, miniCampuran] = await Promise.all([
    getLevelPackages(ujian === "skb" ? "SKB" : "SKD"),
    listPackages({ onlyActive: true, category: ujian === "skb" ? "SKB" : "SKD" }),
    // Mini Tryout campuran (tanpa level) ikut tampil di daftar ini; Mini per level ada di /mini.
    ujian === "skb" ? Promise.resolve([]) : listPackages({ onlyActive: true, category: "SKD", mode: "mini" }),
  ]);
  const listed = [...listedBase, ...miniCampuran.filter((p) => !p.examLevel)];
  // Full Test berlevel tampil pada kartu level; daftar di bawah memuat paket lain.
  const all = listed.filter((p) => totalQuestions(p) > 0 && !(p.examLevel && p.mode === "full"));
  const shown = all.filter((p) => {
    if (diff !== "semua" && (diff === "campuran" ? p.difficulty !== null : p.difficulty !== diff)) return false;
    if (active === "semua") return true;
    if (active === "lainnya") return p.kind === "tingkat_kesulitan" || p.kind === "lainnya";
    return p.kind === active;
  });
  const href = (k: string, d = diff) => {
    const u = new URLSearchParams();
    if (ujian === "skb") u.set("ujian", "skb");
    if (k !== "semua") u.set("kategori", k);
    if (d !== "semua") u.set("kesulitan", d);
    const q = u.toString();
    return `/paket${q ? `?${q}` : ""}`;
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container>
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Paket Simulasi</p>
          <h1 className="mt-2 text-3xl font-bold text-navy-950 sm:text-4xl">Pilih paket latihanmu</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            {ujian === "skb" ? "Simulasi SKB jabatan Pranata Komputer Ahli: Full Test 80 soal 90 menit atau latihan per kelompok kompetensi." : "Kerjakan simulasi SKD lengkap seperti di ruang CAT, atau fokus berlatih per kategori. Setiap paket menampilkan jumlah soal dan durasi pengerjaannya."}
          </p>

          <nav aria-label="Jenis ujian" className="mt-8 flex gap-2">
            {[["skd", "SKD CPNS"], ["skb", "SKB Pranata Komputer Ahli"]].map(([k, label]) => (
              <Link key={k} href={k === "skb" ? "/paket?ujian=skb" : "/paket"} aria-current={ujian === k ? "page" : undefined} className={cn("rounded-xl border px-5 py-2.5 text-sm font-bold transition-colors", ujian === k ? "border-gold-400 bg-gold-400 text-navy-950" : "border-slate-200 bg-white text-navy-800 hover:bg-navy-50")}>
                {label}
              </Link>
            ))}
          </nav>
          <section aria-labelledby="level-title" className="mt-8">
            <h2 id="level-title" className="text-lg font-bold text-navy-900">Full Test per level</h2>
            <p className="mb-4 mt-1 text-sm text-slate-500">Pilih level yang sesuai kemampuanmu. Setiap level hanya berisi soal level itu.</p>
            <LevelCards exam={ujian === "skb" ? "SKB" : "SKD"} packages={levelPackages} />
          </section>
          <h2 className="mt-10 text-lg font-bold text-navy-900">Paket latihan lainnya</h2>
          <nav aria-label="Filter paket" className="mt-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={href(f.key)}
                aria-current={active === f.key ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  active === f.key ? "border-navy-700 bg-navy-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-navy-200 hover:bg-navy-50",
                )}
              >
                {f.label}
              </Link>
            ))}
          </nav>

          {ujian === "skb" && (
            <nav aria-label="Tingkat kesulitan" className="mt-3 flex flex-wrap gap-2">
              {DIFFS.map((d) => (
                <Link key={d.key} href={href(active, d.key)} aria-current={diff === d.key ? "page" : undefined} className={cn("rounded-full border px-3.5 py-1 text-xs font-medium", diff === d.key ? "border-navy-700 bg-navy-100 text-navy-900" : "border-slate-200 bg-white text-slate-600 hover:bg-navy-50")}>
                  {d.label}
                </Link>
              ))}
            </nav>
          )}

          {shown.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
              Belum ada paket pada kategori ini.
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <PackageCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
