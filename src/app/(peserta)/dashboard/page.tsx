import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  ClipboardCheck,
  LineChart,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { FormAlert } from "@/components/auth/FormFields";
import { HistoryTable } from "@/components/dashboard/HistoryTable";
import { ScoreTrendChart } from "@/components/dashboard/ScoreTrendChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { requireUser } from "@/lib/auth/session";
import {
  getDashboardData,
  getRecommendations,
  getSkbDashboardData,
} from "@/lib/data/dashboard";
import { MiniDashboardSection } from "@/components/dashboard/MiniDashboardSection";
import { getMiniDashboard } from "@/lib/data/mini";
import { SkbHistoryTable } from "@/components/dashboard/SkbHistoryTable";

/** Halaman ini bergantung pada sesi login, jadi dirender per request (tidak diprerender). */
export const instant = false;

export const metadata: Metadata = { title: "Dashboard" };

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("id-ID", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(new Date()),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const user = await requireUser();
  const [data, skb, mini, params] = await Promise.all([
    getDashboardData(user.id),
    getSkbDashboardData(user.id),
    getMiniDashboard(user.id),
    searchParams,
  ]);
  const tab = params.ujian === "skb" ? "skb" : params.ujian === "mini" ? "mini" : "skd";
  const recommendations = getRecommendations(data);
  const firstName = user.fullName.split(/\s+/)[0];

  const trend = [...data.history]
    .reverse()
    .slice(-10)
    .map((h, i) => ({ label: `#${i + 1}`, total: h.total }));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {params.status === "password-diperbarui" && (
        <FormAlert type="success">Password berhasil diperbarui.</FormAlert>
      )}

      {/* Sapaan */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 p-6 text-white sm:p-8">
        <div
          aria-hidden
          className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gold-400/20 blur-2xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-navy-200">{greeting()},</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              {firstName}! 👋
            </h1>
            <p className="mt-2 max-w-lg text-sm text-navy-100">
              {data.totalExams === 0
                ? "Siap mengukur kemampuan awalmu? Kerjakan simulasi pertama dan lihat di mana posisimu."
                : "Konsistensi adalah kunci. Lanjutkan latihan hari ini untuk menjaga progresmu."}
            </p>
          </div>
          <ButtonLink
            href="/paket"
            variant="gold"
            size="lg"
            className="shrink-0"
          >
            <PlayCircle className="h-5 w-5" /> Mulai Simulasi
          </ButtonLink>
        </div>
      </section>

      {/* Dua ujian terpisah */}
      <section className="grid gap-4 md:grid-cols-3" aria-label="Pilih ujian">
        {[
          {
            key: "skd",
            title: "FULL TEST SKD",
            meta: "110 soal · 100 menit · EASY / NORMAL / MASTER",
            sub: `${data.totalExams} simulasi selesai`,
            href: "/dashboard",
            start: "/paket",
          },
          {
            key: "skb",
            title: "FULL TEST SKB",
            meta: "80 soal · 90 menit · EASY / NORMAL / MASTER",
            sub: `${skb.totalExams} simulasi selesai`,
            href: "/dashboard?ujian=skb",
            start: "/paket?ujian=skb",
          },
          {
            key: "mini",
            title: "MINI TRYOUT",
            meta: "10 soal · 12 menit · SKD & SKB",
            sub: `${mini.total} mini selesai`,
            href: "/dashboard?ujian=mini",
            start: "/mini",
          },
        ].map((c) => (
          <div
            key={c.key}
            className={`rounded-2xl border p-5 shadow-sm ${tab === c.key ? "border-navy-700 bg-navy-50/60 ring-2 ring-navy-700/20" : "border-slate-200 bg-white"}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-navy-900">{c.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{c.meta}</p>
                <p className="mt-0.5 text-xs text-slate-500">{c.sub}</p>
              </div>
              <ButtonLink href={c.start} variant="gold" size="sm">
                Mulai
              </ButtonLink>
            </div>
            <Link
              href={c.href}
              className="mt-3 inline-block text-sm font-semibold text-navy-700 hover:text-navy-900"
            >
              {tab === c.key ? "Sedang ditampilkan" : "Lihat progres & riwayat"}
            </Link>
          </div>
        ))}
      </section>

      {tab === "mini" ? (
        <MiniDashboardSection data={mini} />
      ) : tab === "skb" ? (
        <>
          <section
            className="grid gap-4 sm:grid-cols-3"
            aria-label="Ringkasan SKB"
          >
            <StatCard
              icon={ClipboardCheck}
              label="SKB dikerjakan"
              value={String(skb.totalExams)}
              caption="Total sesi selesai"
            />
            <StatCard
              icon={BarChart3}
              label="Rata-rata capaian"
              value={
                skb.averagePercent === null ? "–" : `${skb.averagePercent}%`
              }
              caption="Dari skor maksimum tiap paket"
              accent="gold"
            />
            <StatCard
              icon={Award}
              label="Skor tertinggi"
              value={
                skb.bestScore === null ? "–" : `${skb.bestScore}/${skb.bestMax}`
              }
              caption="Rekor pribadi SKB"
              accent="emerald"
            />
          </section>
          {skb.groupAverages.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-semibold text-navy-900">
                Capaian per kelompok kompetensi
              </h2>
              <ul className="mt-4 space-y-3">
                {skb.groupAverages.map((g) => (
                  <li key={g.code}>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-700">{g.name}</span>
                      <span className="font-semibold tabular-nums text-navy-900">
                        {g.percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100">
                      <div
                        className={`h-2 rounded-full ${g.percent >= 70 ? "bg-emerald-500" : g.percent >= 50 ? "bg-gold-500" : "bg-rose-500"}`}
                        style={{ width: `${g.percent}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section
            id="riwayat"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2 className="font-semibold text-navy-900">Riwayat SKB</h2>
              {skb.totalExams > 0 && (
                <span className="text-xs text-slate-500">
                  {skb.totalExams} simulasi
                </span>
              )}
            </div>
            <SkbHistoryTable items={skb.history} />
          </section>
        </>
      ) : (
        <>
          {/* Statistik */}
          <section
            className="grid gap-4 sm:grid-cols-3"
            aria-label="Ringkasan nilai"
          >
            <StatCard
              icon={ClipboardCheck}
              label="Simulasi dikerjakan"
              value={String(data.totalExams)}
              caption="Total sesi selesai"
            />
            <StatCard
              icon={BarChart3}
              label="Nilai rata-rata"
              value={
                data.averageScore === null ? "–" : String(data.averageScore)
              }
              caption="Dari skor maksimum 550"
              accent="gold"
            />
            <StatCard
              icon={Award}
              label="Nilai tertinggi"
              value={data.bestScore === null ? "–" : String(data.bestScore)}
              caption="Rekor pribadi kamu"
              accent="emerald"
            />
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Grafik */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-navy-900">
                  Perkembangan nilai
                </h2>
                <span className="text-xs text-slate-500">
                  10 simulasi terakhir
                </span>
              </div>
              {trend.length > 0 ? (
                <div className="mt-4">
                  <ScoreTrendChart data={trend} />
                </div>
              ) : (
                <div className="mt-4 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center">
                  <LineChart className="h-8 w-8 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    Grafik akan muncul setelah simulasi pertama
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Setiap hasil ujian akan tercatat otomatis.
                  </p>
                </div>
              )}
            </section>

            {/* Rekomendasi */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-semibold text-navy-900">
                <Sparkles className="h-4 w-4 text-gold-500" /> Rekomendasi
                latihan
              </h2>
              <ul className="mt-4 space-y-3">
                {recommendations.map((r) => (
                  <li key={r.title}>
                    <Link
                      href={r.href}
                      className="group block rounded-xl border border-slate-200 p-4 transition-colors hover:border-navy-200 hover:bg-navy-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-navy-900">
                          {r.title}
                        </p>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-700" />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {r.description}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Riwayat */}
          <section
            id="riwayat"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2 className="font-semibold text-navy-900">Riwayat ujian</h2>
              {data.totalExams > 0 && (
                <span className="text-xs text-slate-500">
                  {data.totalExams} simulasi
                </span>
              )}
            </div>
            <HistoryTable items={data.history} />
          </section>
        </>
      )}
    </div>
  );
}
