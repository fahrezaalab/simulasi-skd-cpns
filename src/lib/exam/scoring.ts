import type { SubjectCode } from "@/types";

export const SUBJECTS: SubjectCode[] = ["TWK", "TIU", "TKP"];

export interface PassingGrade {
  TWK: number;
  TIU: number;
  TKP: number;
  note?: string;
}

export interface SubjectEvaluation {
  subject: SubjectCode;
  score: number;
  /** Nilai maksimum pada sesi ini (jumlah soal x 5). 0 bila subtes tidak ada di paket. */
  max: number;
  threshold: number;
  present: boolean;
  /** null bila subtes tidak ada di paket. */
  passed: boolean | null;
}

export interface Evaluation {
  subjects: SubjectEvaluation[];
  /**
   * Status keseluruhan terhadap ambang batas. Hanya bermakna untuk simulasi lengkap
   * (ada TWK, TIU, dan TKP); untuk latihan per kategori hasilnya null.
   */
  passed: boolean | null;
}

/** Bandingkan nilai dengan ambang batas yang diatur admin (tidak ada angka resmi yang diasumsikan). */
export function evaluate(scores: Record<SubjectCode, number>, questionCounts: Record<SubjectCode, number>, grade: PassingGrade): Evaluation {
  const subjects = SUBJECTS.map<SubjectEvaluation>((subject) => {
    const present = questionCounts[subject] > 0;
    return {
      subject,
      score: scores[subject],
      max: questionCounts[subject] * 5,
      threshold: grade[subject],
      present,
      passed: present ? scores[subject] >= grade[subject] : null,
    };
  });
  const full = subjects.every((s) => s.present);
  return { subjects, passed: full ? subjects.every((s) => s.passed) : null };
}
