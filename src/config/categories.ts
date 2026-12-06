/**
 * Kategori ujian dan subtes/kelompok kompetensi.
 * SKD: TWK, TIU, TKP. SKB Pranata Komputer Ahli: enam kelompok kompetensi.
 */
export type SkdCode = "TWK" | "TIU" | "TKP";
export type SkbCode = "PEM" | "DB" | "JAR" | "KEM" | "ANA" | "DAT";
export type AnySubjectCode = SkdCode | SkbCode;
export type CategoryCode = "SKD" | "SKB";

export const SKD_CODES: SkdCode[] = ["TWK", "TIU", "TKP"];

export const SKB_GROUPS: { code: SkbCode; name: string; short: string; slug: string }[] = [
  { code: "PEM", name: "Pemrograman dan Pengembangan Aplikasi", short: "Pemrograman", slug: "pemrograman" },
  { code: "DB", name: "Database dan Pengelolaan Data", short: "Database", slug: "database" },
  { code: "JAR", name: "Jaringan Komputer dan Infrastruktur TI", short: "Jaringan & Infrastruktur", slug: "jaringan" },
  { code: "KEM", name: "Keamanan Informasi dan Siber", short: "Keamanan Informasi", slug: "keamanan" },
  { code: "ANA", name: "Analisis Sistem dan Tata Kelola TI", short: "Analisis & Tata Kelola", slug: "analisis-tata-kelola" },
  { code: "DAT", name: "Data, Statistik, dan Teknologi Digital", short: "Data & Teknologi Digital", slug: "data-digital" },
];

export const SKB_CODES: SkbCode[] = SKB_GROUPS.map((g) => g.code);
export const ALL_SUBJECT_CODES: AnySubjectCode[] = [...SKD_CODES, ...SKB_CODES];

export const isSkbCode = (code: string): code is SkbCode => (SKB_CODES as string[]).includes(code);

export const SUBJECT_NAMES: Record<AnySubjectCode, string> = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensia Umum",
  TKP: "Tes Karakteristik Pribadi",
  ...(Object.fromEntries(SKB_GROUPS.map((g) => [g.code, g.name])) as Record<SkbCode, string>),
};

export const SUBJECT_SHORT: Record<AnySubjectCode, string> = {
  TWK: "TWK",
  TIU: "TIU",
  TKP: "TKP",
  ...(Object.fromEntries(SKB_GROUPS.map((g) => [g.code, g.short])) as Record<SkbCode, string>),
};

export const JOB_LEVELS = [
  { value: "ahli_pertama", label: "Ahli Pertama" },
  { value: "ahli_muda", label: "Ahli Muda" },
  { value: "ahli_madya", label: "Ahli Madya" },
  { value: "ahli_utama", label: "Ahli Utama" },
] as const;
export type JobLevel = (typeof JOB_LEVELS)[number]["value"];
export const levelLabel = (v: string | null | undefined) => JOB_LEVELS.find((l) => l.value === v)?.label ?? null;

/** Label tingkat kesulitan; 'sedang' ditampilkan "Menengah" pada konteks SKB. */
export const DIFFICULTY_LABEL: Record<string, string> = { mudah: "Mudah", sedang: "Menengah", sulit: "Sulit" };
