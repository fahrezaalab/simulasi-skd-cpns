import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/db";
import { examPackages, examResults, examSessions } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { buttonClasses } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Ujian Selesai" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ringkasan sementara. Halaman hasil lengkap (passing grade, pembahasan) dibangun di Tahap 6. */
export default async function ResultPage({ params }: PageProps<"/hasil/[sessionId]">) {
  const { sessionId } = await params;
  if (!UUID.test(sessionId)) notFound();
  const user = await requireUser(`/hasil/${sessionId}`);

  const [row] = await db
    .select({ r: examResults, status: examSessions.status, name: examPackages.name })
    .from(examSessions)
    .innerJoin(examPackages, eq(examPackages.id, examSessions.packageId))
    .leftJoin(examResults, eq(examResults.sessionId, examSessions.id))
    .where(and(eq(examSessions.id, sessionId), eq(examSessions.userId, user.id)))
    .limit(1);
  if (!row) notFound();
  if (row.status === "berlangsung") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">Ujian ini masih berlangsung.</p>
        <Link href={`/ujian/${sessionId}`} className={buttonClasses("primary", "md", "mt-4")}>Lanjutkan ujian</Link>
      </div>
    );
  }
  const r = row.r;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" aria-hidden />
        <h1 className="mt-3 text-2xl font-bold text-navy-950">{row.status === "waktu_habis" ? "Waktu habis, jawaban tersimpan" : "Ujian selesai"}</h1>
        <p className="mt-1 text-slate-600">{row.name}</p>
        {r && (
          <>
            <p className="mt-6 text-sm text-slate-500">Total nilai</p>
            <p className="text-5xl font-extrabold text-navy-900">{r.totalScore}</p>
            <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
              {[
                ["TWK", r.scoreTwk],
                ["TIU", r.scoreTiu],
                ["TKP", r.scoreTkp],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-navy-50 p-3">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-xl font-bold text-navy-900">{v}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <p className="mt-6 text-sm text-slate-500">Analisis lengkap, passing grade, dan pembahasan soal tersedia di Tahap 6.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard" className={buttonClasses("outline", "md")}>Ke Dashboard</Link>
          <Link href="/paket" className={buttonClasses("primary", "md")}>Paket lain</Link>
        </div>
      </div>
    </div>
  );
}
