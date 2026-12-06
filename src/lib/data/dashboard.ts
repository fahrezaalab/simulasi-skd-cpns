import "server-only";
import { pool } from "@/db";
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
  created_at: Date | string;
  package_name: string | null;
}

/**
 * Ambil ringkasan dashboard peserta.
 * Tabel exam_results dibuat pada Tahap 3/6; sebelum itu fungsi ini mengembalikan data kosong.
 * RLS memastikan peserta hanya bisa membaca hasil miliknya sendiri.
 */
export async function getDashboardData(userId: string): Promise<DashboardData> {
  const empty: DashboardData = { history: [], totalExams: 0, averageScore: null, bestScore: null, subjectAverages: null };

  // Tabel exam_results & exam_packages dibuat di Tahap 3/6. Sampai saat itu query ini
  // gagal dengan aman dan dashboard menampilkan keadaan kosong.
  // Filter user_id di server memastikan peserta hanya melihat hasil miliknya.
  let rows: ResultRow[];
  try {
    const res = await pool.query<ResultRow>(
      `select r.id, r.score_twk, r.score_tiu, r.score_tkp, r.total_score, r.is_passed, r.created_at,
              p.name as package_name
         from exam_results r
         left join exam_packages p on p.id = r.package_id
        where r.user_id = $1
        order by r.created_at desc
        limit 50`,
      [userId],
    );
    rows = res.rows;
  } catch {
    return empty;
  }
  if (rows.length === 0) return empty;

  const history: ExamHistoryItem[] = rows.map((r) => {
    return {
      id: r.id,
      packageName: r.package_name ?? "Simulasi",
      date: new Date(r.created_at).toISOString(),
      twk: Number(r.score_twk),
      tiu: Number(r.score_tiu),
      tkp: Number(r.score_tkp),
      total: Number(r.total_score),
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
