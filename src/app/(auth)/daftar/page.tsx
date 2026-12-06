import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Daftar Akun" };

export default function Page() {
  return <ComingSoon title="Daftar Akun" stage="Segera hadir · Tahap 2" description="Registrasi peserta dengan validasi input sedang disiapkan." />;
}
