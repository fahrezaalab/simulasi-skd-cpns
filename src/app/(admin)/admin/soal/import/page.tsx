import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { ImportForm } from "@/components/admin/ImportForm";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Impor Soal dari Excel" };
export const instant = false;

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/soal" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Bank Soal
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Impor Soal dari Excel</h1>
        <p className="mt-1 text-sm text-slate-500">Unggah banyak soal sekaligus. Semua baris diperiksa dulu; jika ada yang salah, tidak ada soal yang disimpan.</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">1. Unduh templat</h2>
        <p className="mt-1 text-sm text-slate-600">Templat berisi contoh soal TWK, TIU, dan TKP beserta petunjuk pengisian.</p>
        {/* Berkas dihasilkan route handler, jadi memakai <a> biasa agar diunduh. */}
        <a href="/admin/soal/template" download className={buttonClasses("outline", "md", "mt-4")}>
          <Download className="h-4 w-4" /> Unduh templat .xlsx
        </a>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">2. Unggah berkas</h2>
        <div className="mt-4">
          <ImportForm />
        </div>
      </section>
    </div>
  );
}
