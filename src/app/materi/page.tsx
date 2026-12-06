import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Materi Pembelajaran" };

export default function Page() {
  return <ComingSoon title="Materi Pembelajaran" stage="Segera hadir · Tahap 3" description="Materi TWK, TIU, dan TKP lengkap dengan contoh soal sedang disiapkan." />;
}
