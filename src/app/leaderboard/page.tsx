import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Leaderboard" };

export default function Page() {
  return <ComingSoon title="Leaderboard" stage="Segera hadir · Tahap 7" description="Peringkat peserta dengan filter periode dan jenis simulasi sedang disiapkan." />;
}
