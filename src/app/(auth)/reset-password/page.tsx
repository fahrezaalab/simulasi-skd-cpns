import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormAlert } from "@/components/auth/FormFields";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Atur Ulang Password" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Membaca ?token dari tautan email (diarahkan oleh /api/auth/reset-password/:token). */
async function ResetContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const invalid = !token || typeof params.error === "string";

  if (invalid) {
    return (
      <div className="space-y-6">
        <FormAlert type="error">Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.</FormAlert>
        <Link href="/lupa-password" className="block text-center text-sm font-semibold text-navy-700 hover:text-navy-900">
          Minta tautan reset baru
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthShell title="Buat password baru" subtitle="Gunakan password yang kuat dan belum pernah dipakai sebelumnya.">
      <Suspense fallback={null}>
        <ResetContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
