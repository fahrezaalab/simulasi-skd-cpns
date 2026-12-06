import type { Metadata } from "next";
import { FormAlert } from "@/components/auth/FormFields";
import { EXAM_LEVELS } from "@/config/levels";
import { MINI_LIMITS, miniTotal } from "@/config/mini-config";
import { requireAdmin } from "@/lib/auth/session";
import { getMiniKinds } from "@/lib/data/mini-config";
import { poolCounts } from "@/lib/data/readiness";
import { SUBJECT_SHORT, type AnySubjectCode } from "@/config/categories";
import { resetMiniKindAction, saveMiniKindAction } from "./actions";

export const metadata: Metadata = { title: "Pengaturan Mini Tryout" };
export const instant = false;

export default async function AdminMiniPage({ searchParams }: PageProps<"/admin/mini">) {
  await requireAdmin("/admin/mini");
  const sp = await searchParams;
  const [kinds, pools] = await Promise.all([getMiniKinds(), Promise.all(EXAM_LEVELS.map((l) => poolCounts(l)))]);
  const pesan = typeof sp.pesan === "string" ? sp.pesan : null;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Pengaturan Mini Tryout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Atur jumlah soal per kategori dan durasi tiap jenis Mini Tryout (berlaku untuk level EASY, NORMAL, dan MASTER). Total soal {MINI_LIMITS.minQuestions} sampai {MINI_LIMITS.maxQuestions}, durasi {MINI_LIMITS.minMinutes} sampai {MINI_LIMITS.maxMinutes} menit.
          Level otomatis dinonaktifkan bila soal aktif pada level itu belum cukup. Sesi yang sedang berjalan tidak berubah.
        </p>
      </div>
      {pesan && <FormAlert type={sp.status === "ok" ? "success" : "error"}>{pesan}</FormAlert>}
      <div className="grid gap-4 md:grid-cols-2">
        {kinds.map((k) => (
          <section key={k.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-navy-950">{k.name}</h2>
                <p className="text-xs text-slate-500">{k.exam} · {miniTotal(k.composition)} soal · {k.minutes} menit{k.isCustom ? " · diubah admin" : " · bawaan"}</p>
              </div>
            </div>
            <form action={saveMiniKindAction} className="mt-4 space-y-3">
              <input type="hidden" name="kind" value={k.slug} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Object.entries(k.composition).map(([code, n]) => (
                  <label key={code} className="text-xs font-medium text-slate-600">
                    Soal {SUBJECT_SHORT[code as AnySubjectCode] ?? code}
                    <input type="number" name={`n_${code}`} defaultValue={n} min={0} max={MINI_LIMITS.maxQuestions} className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
                    <span className="mt-0.5 block text-[11px] font-normal text-slate-400">tersedia: {EXAM_LEVELS.map((l, i) => `${l[0].toUpperCase()} ${pools[i][code] ?? 0}`).join(" / ")}</span>
                  </label>
                ))}
                <label className="text-xs font-medium text-slate-600">
                  Durasi (menit)
                  <input type="number" name="minutes" defaultValue={k.minutes} min={MINI_LIMITS.minMinutes} max={MINI_LIMITS.maxMinutes} className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="h-10 rounded-xl bg-navy-800 px-4 text-sm font-semibold text-white hover:bg-navy-900">Simpan</button>
                {k.isCustom && (
                  <button formAction={resetMiniKindAction} type="submit" className="h-10 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Kembalikan bawaan</button>
                )}
              </div>
            </form>
          </section>
        ))}
      </div>
    </div>
  );
}
