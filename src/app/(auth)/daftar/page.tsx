import type { Metadata } from "next";
import { Suspense } from "react";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { ConfigNotice } from "@/components/auth/ConfigNotice";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Daftar Akun" };

export default function RegisterPage() {
  return (
    <AuthShell title="Buat akun gratis" subtitle="Daftar untuk mulai latihan dan simpan riwayat simulasimu.">
      <ConfigNotice />
      <Suspense fallback={null}>
        <GuestGuard />
      </Suspense>
      <RegisterForm />
    </AuthShell>
  );
}
