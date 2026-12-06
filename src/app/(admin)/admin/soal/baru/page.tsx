import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuestionForm } from "@/components/admin/QuestionForm";
import { listTopics } from "@/lib/data/questions";

export const metadata: Metadata = { title: "Tambah Soal" };
export const instant = false;

export default async function NewQuestionPage() {
  const topics = await listTopics();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/soal" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Bank Soal
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Tambah Soal</h1>
      </div>
      <QuestionForm topics={topics} initial={{ subject: "TWK", difficulty: "sedang", examLevel: "normal", isActive: "on" }} />
    </div>
  );
}
