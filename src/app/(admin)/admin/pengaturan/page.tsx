import type { Metadata } from "next";
import Link from "next/link";
import { AdminContactForm } from "@/components/admin/AdminContactForm";
import { PassingGradeForm } from "@/components/admin/PassingGradeForm";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminContact } from "@/lib/data/admin-contact";
import { getPassingGrade } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Pengaturan" };
export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin("/admin/pengaturan");
  const pg = await getPassingGrade();
  const contact = await getAdminContact();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Pengaturan</h1>
        <p className="mt-1 text-sm text-slate-500">Pengaturan SKD. Pengaturan SKB ada di <Link href="/admin/skb" className="font-semibold text-navy-700 underline">halaman SKB</Link> dan tidak saling memengaruhi.</p>
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">Ambang batas SKD (passing grade)</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">Nilai bawaan hanya contoh. Ambang batas CPNS 2027 belum ditetapkan; isi sesuai pengumuman resmi. Perubahan berlaku untuk hasil yang ditampilkan berikutnya.</p>
        <PassingGradeForm values={{ TWK: pg.TWK, TIU: pg.TIU, TKP: pg.TKP, note: pg.note }} />
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">Kontak admin (bantuan lupa password)</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">Teks ini tampil di halaman Lupa Password saat pengiriman email belum aktif. Pengguna yang lupa password menghubungi admin, lalu admin menekan &quot;Reset password&quot; di menu Pengguna.</p>
        <AdminContactForm value={contact} />
      </section>
    </div>
  );
}
