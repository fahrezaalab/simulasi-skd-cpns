import type { Metadata } from "next";
import Link from "next/link";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SKB_CATEGORY_ID } from "@/db/schema";
import { SkbScoringForm } from "@/components/admin/SkbScoringForm";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Pengaturan SKB" };
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export default async function AdminSkbPage() {
  await requireAdmin("/admin/skb");
  const [cat, groups, results] = await Promise.all([
    db.execute<{ scoring: { correctPoint: number; wrongPoint: number; blankPoint: number }; default_duration_minutes: number; default_question_count: number }>(
      sql`select scoring, default_duration_minutes, default_question_count from exam_categories where id = ${SKB_CATEGORY_ID}`,
    ),
    db.execute<{ code: string; name: string; n: number }>(
      sql`select s.code, s.name, count(q.id)::int as n from subjects s left join questions q on q.subject_id = s.id and q.is_active where s.category_id = ${SKB_CATEGORY_ID} group by s.code, s.name, s.sort_order order by s.sort_order`,
    ),
    db.execute<{ session_id: string; name: string; email: string; package: string; total_score: number; max_score: number | null; correct_count: number; wrong_count: number; blank_count: number; created_at: Date | string }>(
      sql`select r.session_id, u.name, u.email, p.name as package, r.total_score, r.max_score, r.correct_count, r.wrong_count, r.blank_count, r.created_at
            from exam_results r join exam_packages p on p.id = r.package_id join users u on u.id = r.user_id
           where p.category_id = ${SKB_CATEGORY_ID} order by r.created_at desc limit 50`,
    ),
  ]);
  const c = cat.rows[0];
  const scoring = c?.scoring ?? { correctPoint: 5, wrongPoint: 0, blankPoint: 0 };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Pengaturan SKB Pranata Komputer Ahli</h1>
        <p className="mt-1 text-sm text-slate-500">
          Konfigurasi ini hanya berlaku untuk SKB dan tidak mengubah SKD. Durasi dan komposisi soal diatur per paket di{" "}
          <Link href="/admin/paket" className="font-semibold text-navy-700 underline">Paket Simulasi</Link>, soal dikelola di{" "}
          <Link href="/admin/soal" className="font-semibold text-navy-700 underline">Bank Soal</Link>.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">Bobot nilai</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">
          Bawaan: benar 5, salah 0, kosong 0 (maksimum 400 untuk 80 soal). Standar ujian default {c?.default_question_count ?? 80} soal, {c?.default_duration_minutes ?? 90} menit.
        </p>
        <SkbScoringForm values={scoring} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">Kelompok kompetensi dan jumlah soal aktif</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {groups.rows.map((g) => (
            <li key={g.code} className="flex justify-between py-2"><span className="text-slate-700">{g.name}</span><span className="font-semibold tabular-nums text-navy-900">{g.n} soal</span></li>
          ))}
        </ul>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-200 px-5 py-4 font-semibold text-navy-900">Hasil peserta SKB (50 terbaru)</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Peserta</th><th className="px-4 py-3">Paket</th><th className="px-4 py-3 text-right">B/S/K</th><th className="px-4 py-3 text-right">Skor</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.rows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Belum ada hasil SKB.</td></tr>}
              {results.rows.map((r) => (
                <tr key={r.session_id}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{dateFmt.format(new Date(r.created_at))}</td>
                  <td className="px-4 py-3"><span className="font-medium text-navy-900">{r.name}</span><span className="block text-xs text-slate-500">{r.email}</span></td>
                  <td className="px-4 py-3 text-slate-700">{r.package}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.correct_count}/{r.wrong_count}/{r.blank_count}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-navy-900">{r.total_score}/{r.max_score ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
