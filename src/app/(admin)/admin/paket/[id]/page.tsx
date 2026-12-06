import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PackageForm } from "@/components/admin/PackageForm";
import { getPackageForEdit, listSelectableQuestions } from "@/lib/data/packages";

export const metadata: Metadata = { title: "Edit Paket" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditPackagePage({ params }: PageProps<"/admin/paket/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [pkg, questions] = await Promise.all([getPackageForEdit(id), listSelectableQuestions()]);
  if (!pkg) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/paket" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Paket Simulasi
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Edit Paket</h1>
      </div>
      <PackageForm
        key={pkg.id}
        packageId={pkg.id}
        questions={questions}
        initial={{
          name: pkg.name,
          slug: pkg.slug,
          description: pkg.description ?? "",
          category: pkg.categoryCode,
          level: pkg.level ?? "",
          kind: pkg.kind,
          difficulty: pkg.difficulty ?? "",
          examLevel: pkg.examLevel ?? "",
          durationMinutes: String(pkg.durationMinutes),
          shuffleQuestions: pkg.shuffleQuestions,
          shuffleOptions: pkg.shuffleOptions,
          isActive: pkg.isActive,
          questionIds: pkg.questionIds,
        }}
      />
    </div>
  );
}
