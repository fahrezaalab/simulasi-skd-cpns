import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Akun & Password" };
export const instant = false;

export default async function ProfilPage({ searchParams }: PageProps<"/profil">) {
  const user = await requireUser("/profil", { allowMustChange: true });
  const sp = await searchParams;
  const wajib = user.mustChangePassword || sp.wajib === "1";
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Akun &amp; Password</h1>
        <p className="mt-1 text-sm text-slate-600">
          {user.fullName} · {user.email}
        </p>
      </div>
      {wajib && user.mustChangePassword && (
        <div role="alert" className="rounded-xl border border-gold-300 bg-gold-50 px-4 py-3 text-sm text-navy-900">
          Passwordmu baru direset oleh admin. Demi keamanan, buat password baru sekarang sebelum melanjutkan. Gunakan password sementara dari admin sebagai &quot;Password saat ini&quot;.
        </div>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-navy-900">Ganti password</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
