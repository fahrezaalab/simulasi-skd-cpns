import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/ujian/PrintButton";
import { ReviewList } from "@/components/review/ReviewList";
import { requireUser } from "@/lib/auth/session";
import { getResultDetail, isOwnRunningSession } from "@/lib/data/results";
import { getReview } from "@/lib/data/review";

export const metadata: Metadata = { title: "Pembahasan Soal" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Pembahasan hanya terbuka setelah ujian selesai. Selama berlangsung peserta dikembalikan ke ruang ujian. */
export default async function ReviewPage({ params }: PageProps<"/hasil/[sessionId]/pembahasan">) {
  const { sessionId } = await params;
  if (!UUID.test(sessionId)) notFound();
  const user = await requireUser(`/hasil/${sessionId}/pembahasan`);

  if (await isOwnRunningSession(sessionId, user.id)) redirect(`/ujian/${sessionId}`);
  const [review, result] = await Promise.all([getReview(sessionId, user.id), getResultDetail(sessionId, user.id)]);
  if (!review) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/hasil/${sessionId}`} className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-800 print:hidden">
            <ArrowLeft className="h-4 w-4" /> Kembali ke hasil
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-navy-950">Pembahasan: {review.packageName}</h1>
          {result && <p className="text-sm text-slate-500">Nilai kamu {result.totalScore}. Pelajari kunci jawaban dan alasan tiap pilihan di bawah.</p>}
        </div>
        <div className="print:hidden"><PrintButton /></div>
      </div>
      <ReviewList items={review.items} />
    </div>
  );
}
