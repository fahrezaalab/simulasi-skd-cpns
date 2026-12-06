import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { ConfigNotice } from "@/components/auth/ConfigNotice";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { getAdminContact } from "@/lib/data/admin-contact";

export const metadata: Metadata = { title: "Lupa Password" };

/** Bila SMTP aktif: form email. Bila tidak: arahkan pengguna menghubungi admin. */
async function ForgotContent() {
  await connection();
  if (process.env.SMTP_HOST) return <ForgotPasswordForm />;
  const contact = await getAdminContact().catch(() => "");
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-gold-300 bg-gold-50 px-4 py-4 text-sm text-navy-900">
        <p className="font-semibold">Hubungi admin</p>
        <p className="mt-1 leading-relaxed">
          Untuk mereset password, hubungi admin. Admin akan memberimu password sementara, lalu kamu diminta membuat password baru saat masuk.
        </p>
        {contact && <p className="mt-3 whitespace-pre-line rounded-lg bg-white px-3 py-2 font-medium">{contact}</p>}
      </div>
      <Link href="/login" className="block text-center text-sm font-semibold text-navy-700 hover:text-navy-900">
        Kembali ke halaman masuk
      </Link>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Lupa password?" subtitle="Pulihkan akses ke akunmu.">
      <ConfigNotice />
      <Suspense fallback={null}>
        <GuestGuard />
      </Suspense>
      <Suspense fallback={null}>
        <ForgotContent />
      </Suspense>
    </AuthShell>
  );
}
