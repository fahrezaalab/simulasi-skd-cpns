import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ConfigNotice } from "@/components/auth/ConfigNotice";
import { FormAlert } from "@/components/auth/FormFields";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Masuk" };

const statusMessages: Record<string, { type: "success" | "info" | "error"; text: string }> = {
  keluar: { type: "success", text: "Kamu berhasil keluar." },
  "password-diperbarui": { type: "success", text: "Password berhasil diperbarui. Silakan masuk dengan password baru." },
  nonaktif: { type: "error", text: "Akun kamu sedang dinonaktifkan. Hubungi administrator." },
  "tautan-tidak-valid": { type: "error", text: "Tautan tidak valid atau sudah kedaluwarsa. Silakan coba lagi." },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Pesan status dari query string (?status, ?next), dirender di balik Suspense. */
async function LoginNotice({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? statusMessages[params.status] : undefined;
  const hasNext = typeof params.next === "string";
  if (!status && !hasNext) return null;

  return (
    <div className="mb-6">
      {status ? (
        <FormAlert type={status.type}>{status.text}</FormAlert>
      ) : (
        <FormAlert type="info">Silakan masuk terlebih dahulu untuk membuka halaman tersebut.</FormAlert>
      )}
    </div>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell title="Selamat datang kembali" subtitle="Masuk untuk melanjutkan latihan SKD kamu.">
      <ConfigNotice />
      <Suspense fallback={null}>
        <GuestGuard />
        <LoginNotice searchParams={searchParams} />
      </Suspense>
      {/* Form di luar Suspense agar input pengguna tidak hilang saat konten dinamis dimuat. */}
      <LoginForm />
    </AuthShell>
  );
}
