import "server-only";
import { createClient } from "@/lib/supabase/server";
import { examDefaults } from "@/config/site";
import type { SubjectCode } from "@/types";

export interface ExamHistoryItem {
  id: string;
  packageName: string;
  date: string;
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  isPassed: boolean | null;
}

export interface DashboardData {
  history: ExamHistoryItem[];
  totalExams: number;
  averageScore: number | null;
  bestScore: number | null;
  /** Rata-rata persentase capaian per subtes (0–100). */
  subjectAverages: Record<SubjectCode, number> | null;
}

/** Skor maksimum per subtes berdasarkan komposisi soal. */
export const MAX_SCORE: Record<SubjectCode, number> = {
  TWK: examDefaults.composition.TWK * 5,
  TIU: examDefaults.composition.TIU * 5,
  TKP: examDefaults.composition.TKP * 5,
};

interface ResultRow {
  id: string;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  is_passed: boolean | null;
  created_at: string;
  exam_packages: { name: string } | { name: string }[] | null;
}

/**
 * Ambil ringkasan dashboard peserta.
 * Tabel exam_results dibuat pada Tahap 3/6; sebelum itu fungsi ini mengembalikan data kosong.
 * RLS memastikan peserta hanya bisa membaca hasil miliknya sendiri.
 */
export async function getDashboardData(userId: string): Promise<DashboardData> {
  const empty: DashboardData = { history: [], totalExams: 0, averageScore: null, bestScore: null, subjectAverages: null };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exam_results")
    .select("id, score_twk, score_tiu, score_tkp, total_score, is_passed, created_at, exam_packages(name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data || data.length === 0) return empty;

  const rows = data as unknown as ResultRow[];
  const history: ExamHistoryItem[] = rows.map((r) => {
    const pkg = Array.isArray(r.exam_packages) ? r.exam_packages[0] : r.exam_packages;
    return {
      id: r.id,
      packageName: pkg?.name ?? "Simulasi",
      date: r.created_at,
      twk: r.score_twk,
      tiu: r.score_tiu,
      tkp: r.score_tkp,
      total: r.total_score,
      isPassed: r.is_passed,
    };
  });

  const totals = history.map((h) => h.total);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

  return {
    history,
    totalExams: history.length,
    averageScore: Math.round(avg(totals)),
    bestScore: Math.max(...totals),
    subjectAverages: {
      TWK: Math.round((avg(history.map((h) => h.twk)) / MAX_SCORE.TWK) * 100),
      TIU: Math.round((avg(history.map((h) => h.tiu)) / MAX_SCORE.TIU) * 100),
      TKP: Math.round((avg(history.map((h) => h.tkp)) / MAX_SCORE.TKP) * 100),
    },
  };
}

export interface Recommendation {
  title: string;
  description: string;
  href: string;
  subject?: SubjectCode;
}

/** Rekomendasi latihan sederhana berdasarkan subtes dengan capaian terendah. */
export function getRecommendations(data: DashboardData): Recommendation[] {
  if (!data.subjectAverages) {
    return [
      { title: "Kerjakan simulasi pertamamu", description: "Ukur kemampuan awal dengan Simulasi SKD Full Test (110 soal, 100 menit).", href: "/paket" },
      { title: "Pelajari materi TWK", description: "Mulai dari pilar negara dan nasionalisme sebagai fondasi.", href: "/materi#twk", subject: "TWK" },
      { title: "Latihan deret angka TIU", description: "Topik numerik yang sering menjadi pembeda skor.", href: "/materi#tiu", subject: "TIU" },
    ];
  }

  const labels: Record<SubjectCode, string> = {
    TWK: "Tes Wawasan Kebangsaan",
    TIU: "Tes Intelegensia Umum",
    TKP: "Tes Karakteristik Pribadi",
  };
  const sorted = (Object.entries(data.subjectAverages) as [SubjectCode, number][]).sort((a, b) => a[1] - b[1]);

  return sorted.map(([code, pct], i) => ({
    subject: code,
    title: i === 0 ? `Prioritaskan latihan ${code}` : `Pertahankan ${code}`,
    description:
      i === 0
        ? `Capaian rata-rata ${labels[code]} kamu ${pct}%, terendah di antara subtes. Ulangi materi lalu kerjakan latihan ${code}.`
        : `Capaian rata-rata ${pct}%. Kerjakan latihan berkala agar tetap stabil.`,
    href: `/materi#${code.toLowerCase()}`,
  }));
}
