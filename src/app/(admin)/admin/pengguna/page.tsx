import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { ResetPasswordButton } from "@/components/admin/ResetPasswordButton";
import { setUserActiveAction, setUserRoleAction } from "./actions";

export const metadata: Metadata = { title: "Pengguna" };
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/pengguna">) {
  const admin = await requireAdmin("/admin/pengguna");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const like = q ? `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%` : null;
  const res = await db.execute<{ id: string; name: string; email: string; role: "peserta" | "admin"; is_active: boolean; created_at: Date | string; exams: number; skb: number }>(sql`
    select u.id, u.name, u.email, u.role, u.is_active, u.created_at,
           (select count(*)::int from exam_results r join exam_packages p on p.id = r.package_id where r.user_id = u.id and p.category_id = '00000000-0000-4000-8000-000000000001') as exams,
           (select count(*)::int from exam_results r join exam_packages p on p.id = r.package_id where r.user_id = u.id and p.category_id = '00000000-0000-4000-8000-000000000002') as skb
      from users u
     where (${like}::text is null or u.name ilike ${like} or u.email ilike ${like})
     order by u.created_at desc limit 100`);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Pengguna</h1>
        <p className="mt-1 text-sm text-slate-500">Kelola akun peserta dan admin. Akun yang dinonaktifkan tidak dapat masuk dan sesinya langsung dicabut.</p>
      </div>
      <form className="flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Cari nama atau email" className="w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-xl bg-navy-700 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800">Cari</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Pengguna</th><th className="px-4 py-3">Peran</th><th className="px-4 py-3 text-right">SKD</th><th className="px-4 py-3 text-right">SKB</th><th className="px-4 py-3">Daftar</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {res.rows.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">Tidak ada pengguna.</td></tr>}
            {res.rows.map((u) => {
              const self = u.id === admin.id;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3"><span className="font-medium text-navy-900">{u.name}</span>{self && <span className="ml-2 rounded-full bg-navy-700 px-2 py-0.5 text-[10px] font-semibold text-white">Kamu</span>}<span className="block text-xs text-slate-500">{u.email}</span></td>
                  <td className="px-4 py-3">{u.role === "admin" ? <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-700">Admin</span> : <span className="text-slate-600">Peserta</span>}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{u.exams}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{u.skb}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{dateFmt.format(new Date(u.created_at))}</td>
                  <td className="px-4 py-3">{u.is_active ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Aktif</span> : <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">Nonaktif</span>}</td>
                  <td className="px-4 py-3">
                    {self ? <span className="block text-right text-xs text-slate-400">-</span> : (
                      <div className="flex justify-end gap-2">
                        <ResetPasswordButton id={u.id} name={u.name} />
                        <form action={setUserRoleAction}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="role" value={u.role === "admin" ? "peserta" : "admin"} /><button type="submit" className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">{u.role === "admin" ? "Jadikan peserta" : "Jadikan admin"}</button></form>
                        <form action={setUserActiveAction}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="active" value={u.is_active ? "0" : "1"} /><button type="submit" className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">{u.is_active ? "Nonaktifkan" : "Aktifkan"}</button></form>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
