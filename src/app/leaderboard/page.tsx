import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Eye, EyeOff, Trophy } from "lucide-react";
import { setLeaderboardVisibilityAction } from "./actions";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { getCurrentUser } from "@/lib/auth/session";
import { LB_KINDS, LB_PERIODS, getLeaderboard, getVisibility, type LbKind, type LbPeriod } from "@/lib/data/leaderboard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Peringkat peserta simulasi SKD berdasarkan nilai tertinggi, dengan filter periode dan jenis simulasi.",
};
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const dur = (s: number) => `${Math.floor(s / 60)}m ${s % 60}d`;

function pill(active: boolean) {
  return cn(
    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
    active ? "border-navy-700 bg-navy-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-navy-200 hover:bg-navy-50",
  );
}

export default async function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
  await connection();
  const sp = await searchParams;
  const kind = (LB_KINDS.find((k) => k.key === sp.jenis)?.key ?? "full") as LbKind;
  const period = (LB_PERIODS.find((p) => p.key === sp.periode)?.key ?? "semua") as LbPeriod;
  const user = await getCurrentUser();
  const [rows, visible] = await Promise.all([getLeaderboard({ kind, period, viewerId: user?.id }), user ? getVisibility(user.id) : Promise.resolve(true)]);
  const href = (k: LbKind, p: LbPeriod) => `/leaderboard?jenis=${k}&periode=${p}`;
  const me = user ? rows.find((r) => r.userId === user.id) : undefined;
  const showParts = kind === "full";

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-linear-to-b from-navy-50 to-white py-12 sm:py-16">
        <Container className="max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Leaderboard</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold text-navy-950 sm:text-4xl"><Trophy className="h-8 w-8 text-gold-500" aria-hidden /> Peringkat peserta</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Diurutkan dari nilai tertinggi tiap peserta. Jika nilainya sama, pengerjaan tercepat berada di atas. Nama ditampilkan singkat dan email tidak pernah ditampilkan.</p>

          <div className="mt-8 space-y-3">
            <nav aria-label="Jenis simulasi" className="flex flex-wrap gap-2">
              {LB_KINDS.map((k) => <Link key={k.key} href={href(k.key, period)} aria-current={kind === k.key ? "page" : undefined} className={pill(kind === k.key)}>{k.label}</Link>)}
            </nav>
            <nav aria-label="Periode" className="flex flex-wrap gap-2">
              {LB_PERIODS.map((p) => <Link key={p.key} href={href(kind, p.key)} aria-current={period === p.key ? "page" : undefined} className={pill(period === p.key)}>{p.label}</Link>)}
            </nav>
          </div>

          {user && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <p className="text-slate-700">
                {me ? <>Peringkatmu: <strong className="text-navy-900">#{me.rank}</strong> dengan nilai <strong className="text-navy-900">{me.total}</strong>.</> : "Kamu belum punya hasil pada filter ini."}
                {!visible && " Namamu sedang disembunyikan dari publik."}
              </p>
              <form action={setLeaderboardVisibilityAction}>
                <input type="hidden" name="show" value={visible ? "0" : "1"} />
                <button type="submit" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50">
                  {visible ? <><EyeOff className="h-4 w-4" /> Sembunyikan namaku</> : <><Eye className="h-4 w-4" /> Tampilkan namaku</>}
                </button>
              </form>
            </div>
          )}

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Peserta</th>
                    <th className="px-4 py-3 text-right">Nilai</th>
                    {showParts && <><th className="px-4 py-3 text-right">TWK</th><th className="px-4 py-3 text-right">TIU</th><th className="px-4 py-3 text-right">TKP</th></>}
                    <th className="px-4 py-3 text-right">Durasi</th>
                    <th className="px-4 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.length === 0 && (
                    <tr><td colSpan={showParts ? 8 : 5} className="px-4 py-12 text-center text-slate-500">Belum ada hasil pada filter ini. <Link href="/paket" className="font-semibold text-navy-700 hover:underline">Jadilah yang pertama.</Link></td></tr>
                  )}
                  {rows.map((r) => {
                    const mine = r.userId === user?.id;
                    return (
                      <tr key={r.userId} className={cn(mine && "bg-gold-50/70")}>
                        <td className="px-4 py-3.5">
                          <span className={cn("inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold", r.rank === 1 ? "bg-gold-400 text-navy-950" : r.rank <= 3 ? "bg-navy-100 text-navy-800" : "text-slate-600")}>{r.rank}</span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-navy-950">{r.displayName}{mine && <span className="ml-2 rounded-full bg-navy-700 px-2 py-0.5 text-[10px] font-semibold text-white">Kamu</span>}</td>
                        <td className="px-4 py-3.5 text-right text-base font-bold tabular-nums text-navy-900">{r.total}</td>
                        {showParts && <><td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{r.twk}</td><td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{r.tiu}</td><td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{r.tkp}</td></>}
                        <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{dur(r.durationSeconds)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{dateFmt.format(new Date(r.date))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          {!user && <p className="mt-4 text-sm text-slate-500"><Link href="/login?next=/leaderboard" className="font-semibold text-navy-700 hover:underline">Masuk</Link> untuk melihat posisimu sendiri.</p>}
        </Container>
      </main>
      <Footer />
    </>
  );
}
