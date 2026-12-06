import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export const LB_KINDS = [
  { key: "full", label: "Simulasi Lengkap" },
  { key: "twk", label: "Latihan TWK" },
  { key: "tiu", label: "Latihan TIU" },
  { key: "tkp", label: "Latihan TKP" },
  { key: "skb_full", label: "SKB Pranata Komputer (Full)" },
] as const;
export const LB_PERIODS = [
  { key: "semua", label: "Semua waktu" },
  { key: "bulan", label: "Bulan ini" },
  { key: "minggu", label: "Minggu ini" },
] as const;

export type LbKind = (typeof LB_KINDS)[number]["key"];
export type LbPeriod = (typeof LB_PERIODS)[number]["key"];

export interface LeaderboardRow {
  rank: number;
  userId: string;
  /** Nama tampilan yang sudah disamarkan (mis. "Sari P."). Email tidak pernah ditampilkan. */
  displayName: string;
  total: number;
  twk: number;
  tiu: number;
  tkp: number;
  durationSeconds: number;
  date: string;
  attempts: number;
}

/** "Sari Peserta Utama" -> "Sari P." supaya nama lengkap tidak terbuka untuk umum. */
export function maskName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Peserta";
  const first = parts[0].slice(0, 18);
  return parts.length > 1 ? `${first} ${parts[parts.length - 1][0].toUpperCase()}.` : first;
}

/**
 * Peringkat: nilai tertinggi per peserta pada filter terpilih. Seri dipecah oleh durasi tercepat,
 * lalu waktu pengerjaan paling awal. Peserta yang menyembunyikan namanya tidak ditampilkan,
 * tetapi peserta yang sedang login tetap bisa melihat posisinya sendiri.
 */
export async function getLeaderboard(opts: { kind: LbKind; period: LbPeriod; viewerId?: string | null; limit?: number }) {
  const limit = opts.limit ?? 50;
  const viewer = opts.viewerId ?? "";
  const res = await db.execute<{
    rank: number;
    user_id: string;
    name: string;
    total_score: number;
    score_twk: number;
    score_tiu: number;
    score_tkp: number;
    duration_seconds: number;
    created_at: Date | string;
    attempts: number;
  }>(sql`
    with cutoff as (
      select case ${opts.period}::text
        when 'minggu' then date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
        when 'bulan' then date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
        else null end as since
    ),
    best as (
      select distinct on (r.user_id)
             r.user_id, r.total_score, r.score_twk, r.score_tiu, r.score_tkp, r.duration_seconds, r.created_at,
             count(*) over (partition by r.user_id)::int as attempts
        from exam_results r
        join exam_packages p on p.id = r.package_id
       where p.kind = ${opts.kind}::package_kind
         and ((select since from cutoff) is null or r.created_at >= (select since from cutoff))
       order by r.user_id, r.total_score desc, r.duration_seconds asc, r.created_at asc
    ),
    ranked as (
      select b.*, u.name,
             row_number() over (order by b.total_score desc, b.duration_seconds asc, b.created_at asc)::int as rank
        from best b
        join users u on u.id = b.user_id
       where u.is_active and (u.show_on_leaderboard or u.id = ${viewer})
    )
    select * from ranked where rank <= ${limit} or user_id = ${viewer} order by rank
  `);

  const rows: LeaderboardRow[] = res.rows.map((r) => ({
    rank: Number(r.rank),
    userId: r.user_id,
    displayName: maskName(r.name),
    total: Number(r.total_score),
    twk: Number(r.score_twk),
    tiu: Number(r.score_tiu),
    tkp: Number(r.score_tkp),
    durationSeconds: Number(r.duration_seconds),
    date: new Date(r.created_at).toISOString(),
    attempts: Number(r.attempts),
  }));
  return rows;
}

export async function getVisibility(userId: string) {
  const res = await db.execute<{ show_on_leaderboard: boolean }>(sql`select show_on_leaderboard from users where id = ${userId}`);
  return res.rows[0]?.show_on_leaderboard ?? true;
}
