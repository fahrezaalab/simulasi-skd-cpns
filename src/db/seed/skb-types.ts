import type { Diff } from "./types";

export type Level = "ahli_pertama" | "ahli_muda" | "ahli_madya" | "ahli_utama";

/** Pilihan keliru beserta alasan mengapa pilihan itu tidak tepat (ditampilkan di pembahasan). */
export type Distractor = [text: string, why: string];

/**
 * Soal SKB original bergaya studi kasus/analisis (HOTS).
 * [topik, kesulitan, jenjang, soal, jawaban benar, 4 pengecoh, pembahasan, contoh penerapan, referensi]
 */
export type SkbRow = [
  topic: string,
  diff: Diff,
  level: Level,
  q: string,
  correct: string,
  d1: Distractor,
  d2: Distractor,
  d3: Distractor,
  d4: Distractor,
  explain: string,
  application: string,
  reference: string,
];

export interface SkbSeed {
  code: string;
  group: "PEM" | "DB" | "JAR" | "KEM" | "ANA" | "DAT";
  topic: string;
  diff: Diff;
  level: Level;
  q: string;
  options: { body: string; isCorrect: boolean; reason: string | null }[];
  explain: string;
  application: string;
  reference: string;
  inFull: boolean;
}

/** Susun pilihan A-E dengan posisi kunci yang bervariasi; pengecoh membawa alasannya masing-masing. */
export function buildSkb(group: SkbSeed["group"], rows: SkbRow[], notInFull: (i: number) => boolean): SkbSeed[] {
  return rows.map((r, i) => {
    const [topic, diff, level, q, correct, d1, d2, d3, d4, explain, application, reference] = r;
    const pos = (i * i * 3 + i * 2 + 1 + (i >> 2) * 2 + group.charCodeAt(0)) % 5;
    const wrongs = [d1, d2, d3, d4];
    const options = wrongs.map(([body, why]) => ({ body, isCorrect: false, reason: why as string | null }));
    options.splice(pos, 0, { body: correct, isCorrect: true, reason: null });
    return {
      code: `SKB-${group}-${String(i + 1).padStart(2, "0")}`,
      group,
      topic,
      diff,
      level,
      q,
      options,
      explain,
      application,
      reference,
      inFull: !notInFull(i),
    };
  });
}
