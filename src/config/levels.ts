export const EXAM_LEVELS = ["easy", "normal", "master"] as const;
export type ExamLevel = (typeof EXAM_LEVELS)[number];

export const LEVEL_INFO: Record<ExamLevel, { label: string; title: string; tagline: string; skd: string; skb: string; tone: string }> = {
  easy: {
    label: "EASY",
    title: "EASY · Tingkat Pemula",
    tagline: "Soal dasar dan fundamental dengan pilihan jawaban yang jelas. Cocok untuk yang baru mulai belajar.",
    skd: "Konsep dasar kebangsaan, aritmetika dan analogi sederhana, situasi kerja sehari-hari.",
    skb: "Dasar pemrograman, algoritma, database, SQL, jaringan, sistem operasi, keamanan, dan pengantar SPBE.",
    tone: "emerald",
  },
  normal: {
    label: "NORMAL",
    title: "NORMAL · Tingkat Menengah",
    tagline: "Butuh pemahaman lebih dalam, analisis, dan studi kasus sederhana dengan pilihan yang kompetitif.",
    skd: "Penerapan nilai kebangsaan, silogisme, analitis, numerik, studi kasus pelayanan publik.",
    skb: "Struktur data, OOP, web, optimasi query, API, troubleshooting, analisis sistem, tata kelola TI.",
    tone: "navy",
  },
  master: {
    label: "MASTER",
    title: "MASTER · Tingkat Lanjutan",
    tagline: "Studi kasus kompleks yang menggabungkan beberapa konsep, dengan pilihan yang mirip dan masuk akal.",
    skd: "Analisis kasus kenegaraan, penalaran logis kompleks, dilema profesional dan kepemimpinan.",
    skb: "Arsitektur enterprise, distributed systems, cloud, threat analysis, DR/BCP, audit dan risiko TI.",
    tone: "gold",
  },
};

export const levelLabel = (l: ExamLevel | null | undefined) => (l ? LEVEL_INFO[l].label : "Campuran");

/** Pemetaan tingkat kesulitan lama ke level ujian (dipakai seed dan migrasi). */
export const levelFromDifficulty = (d: "mudah" | "sedang" | "sulit"): ExamLevel => (d === "mudah" ? "easy" : d === "sulit" ? "master" : "normal");

export const MINI_QUESTIONS = 10;
export const MINI_MINUTES = 12;

/** Komposisi default Full Test per jenis ujian (kode subtes -> jumlah soal). Dapat diatur admin per paket. */
export const FULL_COMPOSITION = {
  SKD: { TWK: 30, TIU: 35, TKP: 45 },
  SKB: { PEM: 16, DB: 14, JAR: 14, KEM: 14, ANA: 12, DAT: 10 },
} as const;

export interface MiniKind {
  slug: string;
  exam: "SKD" | "SKB";
  name: string;
  composition: Record<string, number>;
}

/** 4 Mini Tryout SKD + 7 Mini Tryout SKB; masing-masing tersedia pada 3 level. */
export const MINI_KINDS: MiniKind[] = [
  { slug: "skd-twk", exam: "SKD", name: "Mini Tryout TWK", composition: { TWK: 10 } },
  { slug: "skd-tiu", exam: "SKD", name: "Mini Tryout TIU", composition: { TIU: 10 } },
  { slug: "skd-tkp", exam: "SKD", name: "Mini Tryout TKP", composition: { TKP: 10 } },
  { slug: "skd-campuran", exam: "SKD", name: "Mini Tryout SKD Campuran", composition: { TWK: 3, TIU: 3, TKP: 4 } },
  { slug: "skb-pemrograman", exam: "SKB", name: "Mini Tryout Pemrograman", composition: { PEM: 10 } },
  { slug: "skb-database", exam: "SKB", name: "Mini Tryout Database", composition: { DB: 10 } },
  { slug: "skb-jaringan", exam: "SKB", name: "Mini Tryout Jaringan Komputer", composition: { JAR: 10 } },
  { slug: "skb-keamanan", exam: "SKB", name: "Mini Tryout Keamanan Informasi", composition: { KEM: 10 } },
  { slug: "skb-analisis", exam: "SKB", name: "Mini Tryout Analisis Sistem", composition: { ANA: 10 } },
  { slug: "skb-spbe", exam: "SKB", name: "Mini Tryout SPBE", composition: { DAT: 10 } },
  { slug: "skb-campuran", exam: "SKB", name: "Mini Tryout SKB Campuran", composition: { PEM: 2, DB: 2, JAR: 2, KEM: 1, ANA: 2, DAT: 1 } },
];
