import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Paket Simulasi" };

export default function Page() {
  return <ComingSoon title="Paket Simulasi" stage="Segera hadir · Tahap 4" description="Daftar paket simulasi SKD dan latihan per kategori sedang disiapkan." />;
}
