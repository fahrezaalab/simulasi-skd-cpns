import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PackageForm } from "@/components/admin/PackageForm";
import { listSelectableQuestions } from "@/lib/data/packages";

export const metadata: Metadata = { title: "Tambah Paket" };
export const instant = false;

export default async function NewPackagePage() {
  const questions = await listSelectableQuestions();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/paket" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Paket Simulasi
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Tambah Paket</h1>
      </div>
      <PackageForm
        questions={questions}
        initial={{ name: "", slug: "", description: "", category: "SKD", level: "", kind: "lainnya", difficulty: "", examLevel: "", durationMinutes: "100", shuffleQuestions: false, shuffleOptions: false, isActive: true, questionIds: [] }}
      />
    </div>
  );
}
