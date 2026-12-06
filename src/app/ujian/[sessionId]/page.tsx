import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ExamRoom } from "@/components/ujian/ExamRoom";
import { requireUser } from "@/lib/auth/session";
import { loadExam } from "@/lib/exam/engine";

export const metadata: Metadata = { title: "Ujian Berlangsung", robots: { index: false } };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ExamPage({ params }: PageProps<"/ujian/[sessionId]">) {
  const { sessionId } = await params;
  if (!UUID.test(sessionId)) notFound();
  const user = await requireUser(`/ujian/${sessionId}`);

  const res = await loadExam(sessionId, user.id, user.fullName);
  if (res.state === "missing") notFound();
  if (res.state === "finished") redirect(`/hasil/${sessionId}`);
  return <ExamRoom payload={res.payload} />;
}
