import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PackageCard, totalQuestions } from "@/components/paket/PackageCard";
import { Container } from "@/components/ui/Container";
import { listPackages } from "@/lib/data/packages";
import { cn } from "@/lib/utils";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Paket Simulasi",
  description: "Pilih paket simulasi SKD CPNS lengkap atau latihan per kategori TWK, TIU, dan TKP.",
};
export const instant = false;

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "full", label: "Simulasi Lengkap" },
  { key: "twk", label: "TWK" },
  { key: "tiu", label: "TIU" },
  { key: "tkp", label: "TKP" },
  { key: "lainnya", label: "Lainnya" },
] as const;

export default async function PackagesPage({ searchParams }: PageProps<"/paket">) {
  await connection();
  const sp = await searchParams;
  const raw = typeof sp.kategori === "string" ? sp.kategori : "semua";
  const active = FILTERS.some((f) => f.key === raw) ? raw : "semua";

  const all = (await listPackages({ onlyActive: true })).filter((p) => totalQuestions(p) > 0);
  const shown = all.filter((p) => {
    if (active === "semua") return true;
    if (active === "lainnya") return p.kind === "tingkat_kesulitan" || p.kind === "lainnya";
    return p.kind === active;
  });

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container>
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Paket Simulasi</p>
          <h1 className="mt-2 text-3xl font-bold text-navy-950 sm:text-4xl">Pilih paket latihanmu</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Kerjakan simulasi SKD lengkap seperti di ruang CAT, atau fokus berlatih per kategori. Setiap paket menampilkan jumlah soal dan durasi pengerjaannya.
          </p>

          <nav aria-label="Filter paket" className="mt-8 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={f.key === "semua" ? "/paket" : `/paket?kategori=${f.key}`}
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
