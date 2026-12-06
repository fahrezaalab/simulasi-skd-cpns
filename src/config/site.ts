/**
 * Konfigurasi identitas platform.
 * Catatan: platform ini BUKAN portal resmi pemerintah dan tidak berafiliasi dengan BKN.
 * Pada Tahap 8 nilai-nilai ini dapat dipindahkan ke tabel system_settings agar bisa diubah admin.
 */
export const siteConfig = {
  name: "SiapSKD",
  tagline: "Simulasi SKD CPNS 2027",
  description:
    "Platform belajar dan simulasi Seleksi Kompetensi Dasar (SKD) CPNS berbasis Computer Assisted Test (CAT). Latihan TWK, TIU, dan TKP dengan timer, penilaian otomatis, dan pembahasan.",
  disclaimer:
    "SiapSKD adalah platform latihan independen dan tidak berafiliasi dengan BKN, KemenPAN-RB, maupun instansi pemerintah mana pun. Informasi resmi seleksi CPNS hanya bersumber dari portal resmi pemerintah.",
  officialInfoUrl: "https://sscasn.bkn.go.id/",
  contactEmail: "halo@siapskd.example",
} as const;

/** Konfigurasi awal ujian. Dapat diubah administrator pada tahap berikutnya. */
export const examDefaults = {
  durationMinutes: 100,
  composition: { TWK: 30, TIU: 35, TKP: 45 },
  scoring: {
    correctPoint: 5, // TWK & TIU
    tkpWeightRange: [1, 5] as const,
  },
} as const;

export const navLinks = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Kategori", href: "/#kategori" },
  { label: "Fitur", href: "/#fitur" },
  { label: "Testimoni", href: "/#testimoni" },
  { label: "FAQ", href: "/#faq" },
] as const;
