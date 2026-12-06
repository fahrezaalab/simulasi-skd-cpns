import { t, type MateriSubject } from "./types";

export const skdMateri: MateriSubject[] = [
  {
    slug: "twk", group: "SKD", code: "TWK", name: "Tes Wawasan Kebangsaan",
    intro: "TWK mengukur pemahaman nilai kebangsaan dan kemampuan menerapkannya pada situasi nyata. Soal modern jarang menghafal pasal; lebih sering berupa kasus yang meminta penilaian sikap yang paling sesuai Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika.",
    tips: ["Hafal intinya, bukan sekadar bunyi pasal: pahami nilai di balik pasal agar bisa dipakai pada kasus.", "Pada soal kasus, pilih jawaban yang menjaga persatuan, mengikuti aturan, dan tidak merugikan kepentingan umum.", "Waspadai pilihan ekstrem (selalu, tidak pernah, semua) kecuali konteks mendukung."],
    topics: [
      t("nasionalisme", "Nasionalisme", "Rasa cinta dan bangga terhadap bangsa yang diwujudkan dalam tindakan nyata, bukan hanya simbol.", "Wujud: menggunakan produk dalam negeri, menjaga persatuan, menghormati keberagaman.", "Berbeda dari chauvinisme (membanggakan bangsa secara berlebihan dan merendahkan bangsa lain).", "Dalam kasus, nasionalisme tampak pada keputusan yang mengutamakan kepentingan bangsa tanpa melanggar hukum."),
      t("integritas", "Integritas", "Konsistensi antara nilai, ucapan, dan perbuatan, termasuk menolak gratifikasi dan konflik kepentingan.", "Kenali bentuk gratifikasi dan kewajiban melaporkannya ke KPK atau unit pengendalian gratifikasi.", "Prinsip: jujur, disiplin, bertanggung jawab, dan antikorupsi.", "Pada kasus atasan memerintah menyimpang, pilih jalur yang sesuai aturan: menolak dengan sopan dan melapor."),
      t("bela-negara", "Bela negara", "Sikap dan perilaku warga negara yang dijiwai cinta tanah air untuk menjaga kelangsungan bangsa dan negara.", "Dasar hukum: Pasal 27 ayat 3 dan Pasal 30 UUD 1945.", "Bentuk: pendidikan kewarganegaraan, pengabdian sesuai profesi, siap menghadapi ancaman nonmiliter.", "Bela negara tidak selalu militer; profesi apa pun dapat menjadi bentuknya."),
      t("pilar-negara", "Pilar negara", "Empat pilar: Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika.", "Pancasila adalah dasar negara dan ideologi; sila-silanya saling berkaitan.", "UUD 1945 adalah konstitusi tertulis; telah diamandemen empat kali (1999-2002).", "Pahami contoh pengamalan tiap sila dalam kehidupan sehari-hari dan pelayanan publik."),
      t("bahasa-indonesia", "Bahasa Indonesia", "Penggunaan bahasa Indonesia yang baik dan benar sesuai PUEBI, termasuk kalimat efektif dan ejaan.", "Kalimat efektif: hemat, jelas, tidak ambigu, paralel.", "Kenali kesalahan umum: pleonasme, kata baku-tidak baku, dan penggunaan tanda baca.", "Bahasa Indonesia berkedudukan sebagai bahasa negara dan bahasa persatuan."),
      t("sejarah-nasional", "Sejarah nasional", "Peristiwa penting perjuangan dan pembentukan negara serta nilai yang dapat diambil darinya.", "Urutan penting: kebangkitan nasional 1908, Sumpah Pemuda 1928, proklamasi 1945, mempertahankan kemerdekaan.", "Fokus pada nilai: persatuan, pengorbanan, dan semangat gotong royong.", "Soal HOTS meminta mengaitkan peristiwa sejarah dengan sikap masa kini."),
      t("sistem-pemerintahan", "Sistem pemerintahan", "Struktur lembaga negara, pembagian kekuasaan, dan otonomi daerah menurut UUD 1945.", "Lembaga negara: MPR, DPR, DPD, Presiden, MA, MK, KY, BPK.", "Prinsip: negara hukum, kedaulatan rakyat, dan checks and balances.", "Otonomi daerah memberi kewenangan mengatur urusan pemerintahan, kecuali yang menjadi urusan pusat."),
    ],
    examples: [
      { q: "Seorang pegawai menerima bingkisan dari pemohon izin sehari sebelum izinnya diproses. Sikap yang paling sesuai nilai integritas adalah ....", options: ["Menerima dan mengucapkan terima kasih agar hubungan baik", "Menolak dengan sopan dan melaporkannya sesuai prosedur pengendalian gratifikasi", "Menerima lalu membagikannya kepada rekan", "Menyimpannya tanpa memproses izin", "Meminta pemohon memberi lebih banyak"], key: 1, explain: "Bingkisan dari pihak yang berkepentingan berpotensi gratifikasi. Menolak dan melapor menjaga independensi pelayanan." },
      { q: "Wujud nasionalisme di era digital yang paling tepat adalah ....", options: ["Menyebarkan berita tanpa memeriksa kebenaran demi cepat", "Menolak produk luar negeri sepenuhnya", "Menggunakan teknologi untuk memajukan layanan dan melawan hoaks", "Mengabaikan perbedaan pendapat", "Hanya aktif saat peringatan hari besar"], key: 2, explain: "Nasionalisme tampak pada tindakan konstruktif: memanfaatkan teknologi untuk kepentingan bangsa dan menjaga ruang informasi." },
    ],
    practice: { label: "Latihan TWK", href: "/paket/latihan-twk" },
  },
  {
    slug: "tiu", group: "SKD", code: "TIU", name: "Tes Intelegensia Umum",
    intro: "TIU mengukur kemampuan verbal, numerik, figural, dan penalaran logis. Kunci skor TIU adalah kecepatan dan ketepatan: kenali pola soal, hindari terjebak di satu nomor, dan latih hitungan cepat.",
    tips: ["Kerjakan soal yang pola-nya sudah dikenal terlebih dahulu, tandai ragu-ragu untuk soal sulit.", "Gunakan eliminasi pilihan untuk soal analitis dan figural.", "Latih perkalian, pecahan, persen, dan deret tanpa kalkulator setiap hari."],
    topics: [
      t("kemampuan-verbal", "Kemampuan verbal", "Sinonim, antonim, dan pemahaman bacaan.", "Perhatikan konteks kalimat sebelum memilih padanan kata.", "Antonim: cari lawan makna pada konteks yang sama (bukan sekadar kata berbeda).", "Pada bacaan, cari gagasan utama pada kalimat awal atau akhir paragraf."),
      t("analogi", "Analogi", "Menemukan hubungan antara dua kata lalu menerapkannya pada pasangan lain.", "Hubungan umum: sebab-akibat, bagian-keseluruhan, alat-fungsi, sinonim, antonim.", "Rumuskan hubungan dalam satu kalimat sebelum melihat pilihan.", "Urutan kata harus sama persis dengan pola pasangan pertama."),
      t("silogisme", "Silogisme", "Menarik kesimpulan dari dua premis dengan logika deduktif.", "Premis universal positif dan negatif; kesimpulan hanya sah bila mengikuti premis.", "Kontraposisi: p→q setara dengan ¬q→¬p.", "Gambar diagram Venn untuk memeriksa kesimpulan."),
      t("analitis", "Analitis", "Penalaran urutan, posisi, dan pengelompokan dari sejumlah syarat.", "Buat tabel atau diagram dari syarat paling pasti terlebih dahulu.", "Lanjutkan dengan syarat bersyarat atau pilihan.", "Periksa semua pilihan terhadap syarat sebelum memilih."),
      t("numerik", "Numerik", "Aritmetika, persentase, perbandingan, kecepatan, dan soal cerita.", "Kuasai pecahan, persen, perbandingan senilai dan berbalik nilai.", "Kecepatan = jarak ÷ waktu; usaha bersama: jumlahkan laju kerja.", "Estimasi dulu untuk memeriksa kewajaran jawaban."),
      t("deret-angka", "Deret angka", "Menemukan pola deret aritmetika, geometri, bertingkat, dan campuran.", "Periksa selisih, rasio, lalu selisih dari selisih.", "Pola selang-seling: pisahkan suku ganjil dan genap.", "Kenali bilangan prima, kuadrat, dan Fibonacci."),
      t("figural", "Figural", "Pola gambar: rotasi, pencerminan, penambahan, dan pengurangan.", "Amati perubahan pada tiap langkah, satu atribut pada satu waktu.", "Rotasi dan refleksi harus dibedakan dengan teliti.", "Eliminasi pilihan yang melanggar satu atribut pola."),
      t("kemampuan-logika", "Kemampuan logika", "Penalaran bersyarat, pernyataan majemuk, dan kesimpulan yang pasti.", "Hati-hati dengan ingkaran: ¬(p ∧ q) = ¬p ∨ ¬q.", "Bedakan syarat perlu dan syarat cukup.", "Jangan menarik kesimpulan yang tidak dijamin premis."),
    ],
    examples: [
      { q: "Deret: 2, 6, 12, 20, 30, ... Angka berikutnya adalah ....", options: ["38", "40", "42", "44", "46"], key: 2, explain: "Selisih 4, 6, 8, 10 sehingga selisih berikutnya 12: 30 + 12 = 42. Polanya n(n+1)." },
      { q: "Semua pegawai wajib mengikuti pelatihan. Sebagian pegawai adalah analis. Kesimpulan yang pasti benar adalah ....", options: ["Semua analis mengikuti pelatihan", "Sebagian analis wajib mengikuti pelatihan", "Tidak ada analis yang wajib pelatihan", "Semua yang mengikuti pelatihan adalah analis", "Sebagian pegawai bukan analis wajib pelatihan saja"], key: 1, explain: "Sebagian pegawai adalah analis dan semua pegawai wajib pelatihan, jadi sebagian analis wajib mengikuti pelatihan." },
    ],
    practice: { label: "Latihan TIU", href: "/paket/latihan-tiu" },
  },
  {
    slug: "tkp", group: "SKD", code: "TKP", name: "Tes Karakteristik Pribadi",
    intro: "TKP menilai karakter dan perilaku kerja sesuai nilai ASN. Tidak ada jawaban salah mutlak; tiap pilihan bernilai 1 sampai 5 menurut kesesuaian dengan nilai pelayanan, integritas, dan kerja sama.",
    tips: ["Pilih tindakan yang proaktif, sesuai aturan, berorientasi pelayanan, dan melibatkan kerja sama.", "Hindari pilihan yang pasif, menyalahkan orang lain, atau melanggar prosedur.", "Waktu TKP terbatas: jangan terlalu lama menimbang satu soal."],
    topics: [
      t("pelayanan-publik", "Pelayanan publik", "Orientasi pada kepuasan dan kebutuhan masyarakat dengan cepat, ramah, dan sesuai prosedur.", "Respons cepat, informasi jelas, dan tidak membeda-bedakan pemohon.", "Jika di luar kewenangan, arahkan dengan benar, jangan abaikan.", "Nilai tertinggi untuk tindakan menyelesaikan masalah pemohon sesuai aturan."),
      t("jejaring-kerja", "Jejaring kerja", "Kemampuan membangun kerja sama lintas unit dan pihak untuk mencapai tujuan bersama.", "Komunikasi terbuka dan saling menghargai.", "Libatkan pihak terkait sejak awal.", "Bangun hubungan jangka panjang, bukan hanya saat butuh."),
      t("sosial-budaya", "Sosial budaya", "Kepekaan dan penghormatan terhadap keberagaman masyarakat.", "Hormati adat dan keyakinan tanpa melanggar hukum.", "Beradaptasi dengan lingkungan kerja dan masyarakat setempat.", "Hindari stereotip dan diskriminasi."),
      t("tik", "Teknologi informasi dan komunikasi", "Memanfaatkan teknologi untuk menunjang kerja dan layanan secara aman.", "Mau belajar aplikasi baru dan membantu rekan.", "Jaga keamanan data dan akun kerja.", "Gunakan teknologi untuk efisiensi, bukan sekadar mengikuti tren."),
      t("profesionalisme", "Profesionalisme", "Bekerja dengan tanggung jawab, kompeten, dan terus belajar.", "Selesaikan tugas tepat waktu dengan kualitas baik.", "Terbuka pada umpan balik.", "Ambil inisiatif tanpa melanggar kewenangan."),
      t("anti-radikalisme", "Anti-radikalisme", "Menolak paham yang bertentangan dengan Pancasila dan memecah persatuan.", "Kritis terhadap informasi provokatif.", "Dahulukan dialog dan hukum.", "Laporkan ancaman kepada pihak berwenang tanpa menghakimi."),
    ],
    examples: [
      { q: "Rekan kerja meminta Anda menyelesaikan laporannya karena ia kewalahan, padahal Anda juga memiliki tenggat. Tindakan paling tepat adalah ....", options: ["Menolak tanpa penjelasan", "Menerima dan mengabaikan tugas sendiri", "Menjelaskan beban Anda, menawarkan bantuan sebagian, dan menyarankan membicarakannya dengan atasan", "Melaporkan rekan sebagai pemalas", "Membiarkan dan fokus pada tugas sendiri"], key: 2, explain: "Pilihan terbaik menjaga tanggung jawab sendiri, tetap membantu, dan melibatkan atasan untuk pembagian beban yang adil." },
    ],
    practice: { label: "Latihan TKP", href: "/paket/latihan-tkp" },
  },
];
