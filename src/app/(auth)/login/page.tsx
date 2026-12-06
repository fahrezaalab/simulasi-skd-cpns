import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Masuk" };

export default function Page() {
  return <ComingSoon title="Masuk" stage="Segera hadir · Tahap 2" description="Halaman login dengan Supabase Auth sedang disiapkan." />;
}
