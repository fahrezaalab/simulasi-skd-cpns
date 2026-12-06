import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { QuestionForm } from "@/components/admin/QuestionForm";
import { getQuestion, listTopics } from "@/lib/data/questions";
import type { QuestionFormValues } from "@/lib/validation/question";

export const metadata: Metadata = { title: "Edit Soal" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditQuestionPage({ params }: PageProps<"/admin/soal/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [q, topics] = await Promise.all([getQuestion(id), listTopics()]);
  if (!q) notFound();

  const initial: QuestionFormValues = {
    subject: q.subject,
    topicId: q.topicId ?? "",
    difficulty: q.difficulty,
    examLevel: q.examLevel,
    body: q.body,
    explanation: q.explanation ?? "",
    tips: q.tips ?? "",
    applicationExample: q.applicationExample ?? "",
    reference: q.reference ?? "",
    level: q.level ?? "",
    isActive: q.isActive ? "on" : "",
    correct: q.options.find((o) => o.isCorrect)?.label ?? "",
  };
  for (const o of q.options) {
    initial[`body_${o.label}`] = o.body;
    initial[`weight_${o.label}`] = String(o.weight);
    initial[`reason_${o.label}`] = o.reason ?? "";
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/soal" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Bank Soal
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Edit Soal {q.seedKey ? <span className="text-base font-medium text-slate-400">({q.seedKey})</span> : null}</h1>
      </div>
      <QuestionForm key={q.id} topics={topics} initial={initial} questionId={q.id} imageId={q.imageId} />
    </div>
  );
}
