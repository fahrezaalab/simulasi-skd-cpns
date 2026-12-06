/** Subtes dan topik materi (21 topik) sesuai kisi-kisi SKD. */
export const subjectSeeds = [
  { code: "TWK", name: "Tes Wawasan Kebangsaan", sortOrder: 1, description: "Nilai kebangsaan, pilar negara, dan sistem pemerintahan." },
  { code: "TIU", name: "Tes Intelegensia Umum", sortOrder: 2, description: "Kemampuan verbal, numerik, figural, dan penalaran logis." },
  { code: "TKP", name: "Tes Karakteristik Pribadi", sortOrder: 3, description: "Karakter dan perilaku kerja sesuai nilai ASN." },
] as const;

export const topicSeeds: Record<"TWK" | "TIU" | "TKP", { slug: string; name: string }[]> = {
  TWK: [
    { slug: "nasionalisme", name: "Nasionalisme" },
    { slug: "integritas", name: "Integritas" },
    { slug: "bela-negara", name: "Bela negara" },
    { slug: "pilar-negara", name: "Pilar negara" },
    { slug: "bahasa-indonesia", name: "Bahasa Indonesia" },
    { slug: "sejarah-nasional", name: "Sejarah nasional" },
    { slug: "sistem-pemerintahan", name: "Sistem pemerintahan" },
  ],
  TIU: [
    { slug: "kemampuan-verbal", name: "Kemampuan verbal" },
    { slug: "analogi", name: "Analogi" },
    { slug: "silogisme", name: "Silogisme" },
    { slug: "analitis", name: "Analitis" },
    { slug: "numerik", name: "Numerik" },
    { slug: "deret-angka", name: "Deret angka" },
    { slug: "figural", name: "Figural" },
    { slug: "kemampuan-logika", name: "Kemampuan logika" },
  ],
  TKP: [
    { slug: "pelayanan-publik", name: "Pelayanan publik" },
    { slug: "jejaring-kerja", name: "Jejaring kerja" },
    { slug: "sosial-budaya", name: "Sosial budaya" },
    { slug: "tik", name: "Teknologi informasi dan komunikasi" },
    { slug: "profesionalisme", name: "Profesionalisme" },
    { slug: "anti-radikalisme", name: "Anti-radikalisme" },
  ],
};

/**
 * Pengaturan awal. Nilai passing grade hanyalah NILAI AWAL yang dapat diubah admin.
 * CPNS 2027 belum memiliki ketetapan resmi; sesuaikan setelah ada pengumuman.
 */
export const settingSeeds = [
  { key: "platform_name", value: "SiapSKD", description: "Nama platform" },
  { key: "exam_duration_minutes", value: 100, description: "Durasi simulasi SKD penuh (menit)" },
  { key: "exam_composition", value: { TWK: 30, TIU: 35, TKP: 45 }, description: "Jumlah soal per subtes pada simulasi penuh" },
  {
    key: "scoring",
    value: { correctPoint: 5, wrongPoint: 0, blankPoint: 0, tkpMin: 1, tkpMax: 5 },
    description: "Aturan penilaian",
  },
  {
    key: "passing_grade",
    value: {
      TWK: 65,
      TIU: 80,
      TKP: 166,
      note: "Nilai awal mengacu pada ketentuan sebelumnya (CPNS 2024) hanya sebagai contoh. Ambang batas CPNS 2027 belum ditetapkan; ubah sesuai pengumuman resmi.",
    },
    description: "Nilai ambang batas per subtes (dapat dikonfigurasi admin)",
  },
] as const;
