/**
 * Bentuk data pembahasan yang netral terhadap jenis ujian, sehingga halaman yang sama
 * dapat dipakai ulang untuk SKD dan modul ujian lain (mis. SKB).
 */
export type ReviewStatus = "benar" | "salah" | "sebagian" | "kosong";

export interface ReviewOption {
  id: string;
  label: string;
  body: string;
  /** Bobot nilai pilihan ini (TWK/TIU: 5 untuk kunci, 0 lainnya; TKP: 1-5). */
  weight: number;
  isCorrect: boolean;
  reason: string | null;
  isChosen: boolean;
}

export interface ReviewItem {
  number: number;
  questionId: string;
  subject: string;
  topic: string | null;
  body: string;
  imageId: string | null;
  options: ReviewOption[];
  status: ReviewStatus;
  /** Poin yang diperoleh dan poin maksimum untuk soal ini. */
  earned: number;
  maxPoints: number;
  doubtful: boolean;
  explanation: string | null;
  tips: string | null;
  /** Bagian tambahan khusus jenis ujian (mis. contoh penerapan, referensi). */
  extras: { label: string; text: string }[];
  /** true bila bobot beragam per pilihan (TKP), sehingga ditampilkan sebagai skor, bukan benar/salah. */
  weighted: boolean;
}
