import type { Metadata } from "next";
import { Suspense } from "react";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { ConfigNotice } from "@/components/auth/ConfigNotice";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Lupa Password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Lupa password?" subtitle="Masukkan email akunmu. Kami akan mengirim tautan untuk membuat password baru.">
      <ConfigNotice />
      <Suspense fallback={null}>
        <GuestGuard />
      </Suspense>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
