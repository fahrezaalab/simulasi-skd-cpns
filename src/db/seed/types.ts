export type Diff = "mudah" | "sedang" | "sulit";

/** Soal pilihan ganda berkunci tunggal (TWK/TIU). */
export interface KeyedSeed {
  topic: string; // slug topik
  diff: Diff;
  q: string;
  options: [string, string, string, string, string];
  key: 0 | 1 | 2 | 3 | 4; // indeks opsi benar (A=0 ... E=4)
  explain: string;
  tips: string;
}

/** Opsi TKP: teks, bobot 1-5, dan alasan penilaian. */
export type TkpOption = [text: string, weight: 1 | 2 | 3 | 4 | 5, reason: string];

export interface TkpSeed {
  topic: string;
  diff: Diff;
  q: string;
  options: [TkpOption, TkpOption, TkpOption, TkpOption, TkpOption];
  explain: string;
  tips: string;
}

/**
 * Susun opsi dengan jawaban benar di posisi tertentu.
 * Posisi default divariasikan berdasarkan nomor soal agar kunci tidak selalu sama.
 */
export function place(correct: string, wrongs: [string, string, string, string], index: number, pos?: 0 | 1 | 2 | 3 | 4) {
  const p = pos ?? ((index * index * 3 + index * 2 + 1 + (index >> 2) * 2) % 5);
  const opts = [...wrongs];
  opts.splice(p, 0, correct);
  return { options: opts as [string, string, string, string, string], key: p as 0 | 1 | 2 | 3 | 4 };
}
