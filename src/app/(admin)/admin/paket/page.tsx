import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { togglePackageAction } from "./actions";
import { DeletePackageButton } from "@/components/admin/DeletePackageButton";
import { FormAlert } from "@/components/auth/FormFields";
import { buttonClasses } from "@/components/ui/Button";
import { listPackages } from "@/lib/data/packages";
import { kindLabel } from "@/lib/validation/package";
import { SKB_CODES, SKD_CODES, SUBJECT_SHORT } from "@/config/categories";
import { activeTotal } from "@/lib/data/packages";
import { poolCounts } from "@/lib/data/readiness";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Paket Simulasi" };
export const instant = false;

export default async function AdminPackagesPage({ searchParams }: PageProps<"/admin/paket">) {
  const sp = await searchParams;
  const packages = await listPackages({ onlyActive: false, includeMini: true });
  const [pe, pn, pm] = await Promise.all([poolCounts("easy"), poolCounts("normal"), poolCounts("master")]);
  const pools = { easy: pe, normal: pn, master: pm };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Paket Simulasi</h1>
          <p className="mt-1 text-sm text-slate-500">Atur paket soal, durasi, dan status tampil untuk peserta.</p>
        </div>
        <Link href="/admin/paket/baru" className={buttonClasses("primary", "md")}>
          <Plus className="h-4 w-4" /> Tambah Paket
        </Link>
      </div>

      {sp.status === "tersimpan" && <FormAlert type="success">Paket berhasil disimpan.</FormAlert>}
      {sp.status === "belum-cukup" && <FormAlert type="error">{typeof sp.pesan === "string" ? sp.pesan : "Soal belum cukup untuk mengaktifkan paket."}</FormAlert>}
      {sp.status === "terhapus" && <FormAlert type="success">Paket berhasil dihapus.</FormAlert>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Paket</th>
              <th className="px-4 py-3">Soal (komposisi)</th>
              <th className="px-4 py-3">Durasi</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {packages.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">Belum ada paket. Jalankan <code>npm run db:seed</code> atau tambah paket baru.</td>
              </tr>
            )}
            {packages.map((p) => {
              const total = activeTotal(p);
              const isMini = p.mode === "mini";
              const need = p.composition ? Object.entries(p.composition) : [];
              const have = (code: string) => (isMini && p.examLevel ? pools[p.examLevel][code] ?? 0 : p.counts[code as never] ?? 0);
              const short = need.filter(([c, n]) => have(c) < n);
              const comp = [...SKD_CODES, ...SKB_CODES].filter((c) => (p.counts[c] ?? 0) > 0).map((c) => `${SUBJECT_SHORT[c]} ${p.counts[c]}`).join(" / ");
              return (
                <tr key={p.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-950">{p.name}</p>
                    <p className="text-xs text-slate-500"><span className="font-semibold text-navy-700">{p.categoryCode}</span> · {kindLabel(p.kind)}{p.examLevel ? ` · ${p.examLevel.toUpperCase()}` : ""}{p.difficulty ? ` · ${p.difficulty}` : ""}{isMini ? " · Mini Tryout" : ` · /paket/${p.slug}`}</p>
                    {short.length > 0 && <p className="mt-1 text-xs font-medium text-amber-700">Belum bisa aktif. Soal kurang: {short.map(([c, n]) => `${c} ${have(c)}/${n}`).join(", ")}</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {isMini ? <><strong>10</strong> <span className="text-slate-500">({need.map(([c, n]) => `${c} ${n}`).join(" / ")}, acak dari bank level)</span></> : <><strong>{total}</strong> <span className="text-slate-500">({comp})</span></>}
                    {p.totalAssigned !== total && <p className="text-xs text-amber-700">{p.totalAssigned - total} soal nonaktif</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.durationMinutes} menit</td>
                  <td className="px-4 py-3">
                    <form action={togglePackageAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="next" value={p.isActive ? "0" : "1"} />
                      <button
                        type="submit"
                        title={p.isActive ? "Klik untuk menonaktifkan" : "Klik untuk mengaktifkan"}
                        className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", p.isActive ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}
                      >
                        {p.isActive ? "Aktif" : "Nonaktif"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    {isMini ? <p className="text-right text-xs text-slate-400">Dikelola sistem</p> : <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/paket/${p.id}`} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-navy-700 hover:bg-navy-50">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <DeletePackageButton id={p.id} />
                    </div>}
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
