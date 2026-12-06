import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { requireUser } from "@/lib/auth/session";

/** Halaman ini bergantung pada sesi login, jadi dirender per request (tidak diprerender). */
export const instant = false;

export const metadata: Metadata = { title: "Atur Ulang Password" };

export default async function ResetPasswordPage() {
  // Halaman ini dibuka dari tautan email yang sudah menghasilkan sesi sementara.
  await requireUser("/reset-password");
  return (
    <AuthShell title="Buat password baru" subtitle="Gunakan password yang kuat dan belum pernah dipakai sebelumnya.">
      <ResetPasswordForm />
    </AuthShell>
  );
}
