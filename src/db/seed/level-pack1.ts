import { place, type KeyedSeed, type TkpSeed, type TkpOption } from "./types";

/**
 * Paket tambahan 1 untuk melengkapi bank soal per level (soal original, bukan soal ujian resmi).
 * EASY = konsep dasar, MASTER = multi-konsep dengan pengecoh yang masuk akal.
 */
type Row = [topic: string, diff: KeyedSeed["diff"], q: string, correct: string, wrongs: [string, string, string, string], explain: string, tips: string];

const twkRows: Row[] = [
  ["pilar-negara", "mudah", "Sila pertama Pancasila berbunyi ....", "Ketuhanan Yang Maha Esa", ["Kemanusiaan yang adil dan beradab", "Persatuan Indonesia", "Kerakyatan yang dipimpin oleh hikmat kebijaksanaan", "Keadilan sosial bagi seluruh rakyat Indonesia"], "Urutan sila: 1 Ketuhanan Yang Maha Esa, 2 Kemanusiaan yang adil dan beradab, 3 Persatuan Indonesia, 4 Kerakyatan, 5 Keadilan sosial.", "Hafalkan urutan sila dengan lambang pada perisai Garuda."],
  ["pilar-negara", "mudah", "Semboyan Bhinneka Tunggal Ika berarti ....", "berbeda-beda tetapi tetap satu", ["bersatu kita teguh", "satu nusa satu bangsa", "tanah air kita", "gotong royong"], "Bhinneka Tunggal Ika berasal dari bahasa Jawa Kuno dan bermakna berbeda-beda tetapi tetap satu jua.", "Pahami makna harfiah sebelum mengaitkannya dengan konteks."],
  ["sejarah-nasional", "mudah", "Proklamasi kemerdekaan Indonesia dibacakan pada tanggal ....", "17 Agustus 1945", ["1 Juni 1945", "28 Oktober 1928", "18 Agustus 1945", "20 Mei 1908"], "Proklamasi dibacakan Soekarno dan Mohammad Hatta pada 17 Agustus 1945 di Jakarta.", "Bedakan tanggal proklamasi dengan tanggal pengesahan UUD 1945 (18 Agustus)."],
  ["sistem-pemerintahan", "mudah", "Lembaga negara yang berwenang menguji undang-undang terhadap UUD 1945 adalah ....", "Mahkamah Konstitusi", ["Mahkamah Agung", "Dewan Perwakilan Rakyat", "Komisi Yudisial", "Badan Pemeriksa Keuangan"], "Pasal 24C UUD 1945 memberi Mahkamah Konstitusi kewenangan menguji undang-undang terhadap UUD.", "MK menguji UU terhadap UUD, MA menguji peraturan di bawah UU terhadap UU."],
  ["bela-negara", "mudah", "Contoh sikap bela negara di lingkungan sekolah atau kantor adalah ....", "mematuhi aturan dan menjaga nama baik institusi", ["membolos agar tidak terlibat konflik", "menyebarkan keburukan teman", "mengabaikan tugas kelompok", "membuang sampah sembarangan"], "Bela negara tidak hanya militer; kedisiplinan dan menjaga nama baik institusi adalah wujud nyata dalam keseharian.", "Pilih perilaku positif yang konkret dan dapat dilakukan setiap hari."],
  ["integritas", "mudah", "Seorang pegawai menemukan dompet berisi uang di ruang rapat. Tindakan yang mencerminkan integritas adalah ....", "menyerahkan dompet itu kepada petugas atau pemiliknya", ["mengambil uangnya dan membuang dompetnya", "membiarkannya agar tidak terlibat", "membagi uangnya dengan rekan", "menyimpannya sampai ada yang menanyakan"], "Integritas berarti jujur ketika tidak ada yang mengawasi dan segera mengembalikan barang bukan miliknya.", "Pilihan yang aktif mengembalikan kepada pemilik biasanya paling benar."],
  ["bahasa-indonesia", "mudah", "Kalimat yang menggunakan kata baku adalah ....", "Ia mengubah jadwal rapat karena ada kegiatan lain.", ["Ia merubah jadwal rapat karena ada kegiatan lain.", "Dia mengganti jadwal rapat karna ada kegiatan lain.", "Ia ngubah jadwal rapat karena ada kegiatan lain.", "Ia merobah jadwal rapat karena ada kegiatan lain."], "Bentuk baku adalah mengubah (dari kata dasar ubah), bukan merubah, merobah, atau ngubah.", "Perhatikan kata dasar sebelum menambah imbuhan me-."],
  ["sistem-pemerintahan", "mudah", "Kepala daerah tingkat provinsi disebut ....", "gubernur", ["bupati", "wali kota", "camat", "lurah"], "Gubernur memimpin provinsi, bupati memimpin kabupaten, wali kota memimpin kota, camat memimpin kecamatan.", "Susun hierarki wilayah dari provinsi sampai desa."],
  ["nasionalisme", "mudah", "Cara paling tepat generasi muda menunjukkan cinta tanah air adalah ....", "berprestasi dan menggunakan produk dalam negeri secara bijak", ["mengejek budaya daerah lain", "menolak semua budaya asing tanpa alasan", "hanya mengibarkan bendera saat 17 Agustus", "tidak peduli pada masalah lingkungan"], "Cinta tanah air diwujudkan lewat karya, prestasi, dan kepedulian nyata, bukan sikap menutup diri atau merendahkan pihak lain.", "Pilih sikap positif yang produktif dan inklusif."],
  // MASTER
  ["sistem-pemerintahan", "sulit", "Pemerintah daerah menerbitkan peraturan yang mewajibkan izin khusus untuk komoditas yang tata niaganya telah diatur undang-undang nasional dan bertentangan dengan ketentuan tersebut. Pendekatan yang paling sesuai dengan hierarki peraturan perundang-undangan dan prinsip negara kesatuan adalah ....", "peraturan daerah tidak boleh bertentangan dengan peraturan yang lebih tinggi sehingga dapat diuji dan dibatalkan melalui mekanisme yang sah", ["peraturan daerah otomatis berlaku karena daerah memiliki otonomi penuh", "undang-undang gugur bila daerah berbeda pendapat", "masyarakat bebas memilih aturan mana yang diikuti", "peraturan daerah hanya dapat dibatalkan oleh pemerintah daerah lain"], "Otonomi daerah berjalan dalam kerangka NKRI; peraturan daerah tidak boleh bertentangan dengan peraturan yang lebih tinggi dan dapat diuji melalui mekanisme yang diatur hukum.", "Kaitkan otonomi dengan asas hierarki peraturan perundang-undangan."],
  ["integritas", "sulit", "Atasan meminta Anda mengubah laporan realisasi anggaran agar tampak sesuai target, padahal ada selisih akibat kendala lapangan. Anda juga takut dicap tidak loyal. Langkah yang paling mencerminkan integritas dan profesionalisme adalah ....", "menyampaikan data apa adanya disertai analisis kendala dan usulan perbaikan, serta memakai saluran pengaduan bila tekanan berlanjut", ["menuruti permintaan karena atasan bertanggung jawab penuh", "mengubah sebagian angka agar selisihnya kecil", "diam-diam menyebarkan selisih itu ke rekan kantor", "mengajukan cuti agar tidak terlibat"], "Integritas menuntut kejujuran data. Loyalitas kepada institusi berarti membantu atasan mengambil keputusan berdasarkan fakta, bukan memanipulasi laporan.", "Cari jawaban yang jujur, solutif, dan menyediakan jalur resmi."],
];

const tiuRows: Row[] = [
  ["numerik", "mudah", "Hasil dari 25 + 17 − 12 adalah ....", "30", ["24", "28", "32", "42"], "25 + 17 = 42, lalu 42 − 12 = 30.", "Kerjakan dari kiri ke kanan untuk operasi berjenjang sama."],
  ["numerik", "mudah", "Sebuah pensil seharga Rp2.500. Harga 8 pensil adalah ....", "Rp20.000", ["Rp18.000", "Rp22.000", "Rp25.000", "Rp16.000"], "8 × 2.500 = 20.000.", "Kalikan harga satuan dengan jumlah."],
  ["deret-angka", "mudah", "Lanjutan deret 3, 6, 9, 12, ... adalah ....", "15", ["14", "16", "18", "13"], "Setiap suku bertambah 3, sehingga setelah 12 adalah 15.", "Cari selisih antar suku berurutan."],
  ["analogi", "mudah", "Dokter : rumah sakit = guru : ....", "sekolah", ["buku", "murid", "ijazah", "pasar"], "Dokter bekerja di rumah sakit, guru bekerja di sekolah (hubungan profesi dan tempat kerja).", "Tentukan hubungan pasangan pertama, terapkan pada pasangan kedua."],
  ["kemampuan-verbal", "mudah", "Sinonim kata \"efisien\" adalah ....", "tepat guna dan hemat sumber daya", ["boros waktu", "sulit dilakukan", "tidak teratur", "berlebihan"], "Efisien berarti mencapai hasil dengan penggunaan waktu, tenaga, dan biaya yang tepat.", "Pahami makna kata dalam kalimat sehari-hari."],
  ["silogisme", "mudah", "Semua pegawai wajib mengisi presensi. Dewi adalah pegawai. Kesimpulan yang tepat adalah ....", "Dewi wajib mengisi presensi", ["Dewi tidak wajib mengisi presensi", "Semua yang mengisi presensi adalah Dewi", "Dewi bukan pegawai", "Sebagian pegawai tidak mengisi presensi"], "Premis umum berlaku bagi anggota kelompoknya, sehingga Dewi wajib mengisi presensi.", "Gunakan pola: semua A adalah B, C adalah A, maka C adalah B."],
  ["numerik", "mudah", "Nilai 20% dari 150 adalah ....", "30", ["20", "25", "35", "40"], "20% × 150 = 0,2 × 150 = 30.", "Ubah persen menjadi pecahan desimal."],
];

export const levelPack1Twk: (KeyedSeed & { code: string })[] = twkRows.map(([topic, diff, q, correct, wrongs, explain, tips], i) => {
  const { options, key } = place(correct, wrongs, i + 40);
  return { code: `TWK-L1-${String(i + 1).padStart(2, "0")}`, topic, diff, q, options, key, explain, tips };
});

export const levelPack1Tiu: (KeyedSeed & { code: string })[] = tiuRows.map(([topic, diff, q, correct, wrongs, explain, tips], i) => {
  const { options, key } = place(correct, wrongs, i + 40);
  return { code: `TIU-L1-${String(i + 1).padStart(2, "0")}`, topic, diff, q, options, key, explain, tips };
});

type O = [text: string, reason: string];
type TRow = [topic: string, q: string, opts: [O, O, O, O, O], tips: string];

/** Opsi ditulis dari bobot 5 ke 1, lalu diputar deterministik. */
const tkpRows: TRow[] = [
  ["profesionalisme", "Tim Anda diminta menyelesaikan laporan tahunan dalam tiga hari, sementara dua rekan tiba-tiba sakit dan atasan sedang dinas luar. Data masih tersebar di beberapa unit dan sebagian belum terverifikasi.",
    [["Memetakan bagian yang paling mendesak, membagi ulang tugas yang tersisa, mengonfirmasi prioritas kepada atasan lewat pesan singkat, dan meminta data terverifikasi dari unit terkait", "Solutif, terstruktur, dan menjaga akuntabilitas dengan melibatkan atasan."],
     ["Mengerjakan semua bagian sendiri sampai larut malam tanpa memberi tahu siapa pun", "Berdedikasi tetapi berisiko, tidak ada koordinasi."],
     ["Menyelesaikan bagian yang data lengkapnya dan menandai sisanya sebagai menunggu data", "Aman namun kurang proaktif mengejar data."],
     ["Menunggu atasan kembali untuk menentukan langkah", "Pasif dan membuang waktu."],
     ["Menyerahkan laporan apa adanya meski ada data belum terverifikasi", "Mengorbankan akurasi dan akuntabilitas."]],
    "Pilih respons yang terstruktur, berkoordinasi, dan tetap menjaga mutu."],
  ["pelayanan-publik", "Seorang warga marah di loket Anda karena izinnya ditolak. Ia merekam Anda dan mengancam menyebarkan videonya. Penolakan itu sah karena dokumen persyaratan memang belum lengkap.",
    [["Tetap tenang, menjelaskan alasan penolakan dengan merujuk aturan, menunjukkan daftar kekurangan, dan menawarkan bantuan agar berkasnya dapat segera dilengkapi", "Profesional, transparan, dan berorientasi solusi."],
     ["Meminta ia berhenti merekam lalu menutup loket sementara", "Defensif dan menghambat pelayanan."],
     ["Meminta rekan menggantikan Anda agar tidak terbawa emosi", "Menghindar tanpa menyelesaikan masalah."],
     ["Membalas dengan nada tinggi agar ia berhenti mengancam", "Memperkeruh suasana."],
     ["Meloloskan izinnya agar videonya tidak tersebar", "Melanggar aturan dan integritas."]],
    "Tetap tenang, jelaskan dasar aturan, dan tawarkan jalan keluar."],
  ["jejaring-kerja", "Anda mengetahui dua unit kerja bersaing karena tumpang tindih program, sehingga data yang dibutuhkan instansi lain tidak pernah disepakati. Anda ditugaskan mengoordinasikan data tersebut.",
    [["Mengundang kedua unit untuk memetakan kewenangan masing-masing, menyepakati definisi data, lalu menetapkan satu sumber data bersama yang disahkan pimpinan", "Kolaboratif, memecahkan akar masalah, dan formal."],
     ["Meminta kedua unit mengirim data sendiri-sendiri lalu menggabungkannya", "Tidak menyelesaikan perbedaan definisi."],
     ["Mengikuti unit yang lebih berpengaruh", "Tidak objektif."],
     ["Melaporkan kegagalan koordinasi tanpa usulan", "Tidak solutif."],
     ["Menghindari urusan karena bukan wewenang Anda", "Mengabaikan tugas."]],
    "Cari solusi kolaboratif yang menyelesaikan akar masalah."],
  ["tik", "Aplikasi layanan kantor Anda baru saja diperbarui, namun sebagian rekan senior kesulitan dan lebih memilih cara manual. Target digitalisasi layanan semester ini terancam.",
    [["Membuat panduan singkat dan sesi pendampingan bergilir, mengumpulkan masukan pengguna, serta melaporkan kendala kepada tim pengembang", "Adaptif, suportif, dan berbasis umpan balik."],
     ["Mewajibkan semua pindah ke aplikasi baru mulai besok", "Tegas tetapi mengabaikan kesiapan pengguna."],
     ["Membiarkan sebagian rekan tetap manual sampai mereka siap sendiri", "Tidak mendukung target."],
     ["Mengerjakan penginputan rekan senior supaya cepat selesai", "Tidak menyelesaikan akar masalah."],
     ["Menyalahkan tim pengembang atas aplikasi yang sulit dipakai", "Tidak konstruktif."]],
    "Pilih langkah yang mendampingi pengguna dan memberi masukan."],
  ["anti-radikalisme", "Di grup pesan kantor, seorang rekan membagikan tulisan bernada kebencian terhadap kelompok tertentu dan mengajak anggota grup membenarkannya. Beberapa orang mulai ikut menanggapi.",
    [["Mengingatkan secara sopan di grup bahwa konten tersebut tidak sesuai nilai ASN, menawarkan sumber informasi yang berimbang, dan melapor kepada pengelola grup atau atasan bila berlanjut", "Tegas dan santun serta memakai jalur resmi."],
     ["Keluar dari grup tanpa memberi tanggapan", "Menghindar dan membiarkan konten menyebar."],
     ["Mengabaikan karena itu urusan pribadi rekan", "Tidak peduli pada lingkungan kerja."],
     ["Membalas dengan ejekan kepada rekan tersebut", "Memperburuk suasana."],
     ["Ikut membagikan tulisan itu untuk dibahas bersama", "Memperluas konten bermasalah."]],
    "Utamakan sikap tegas yang santun dan gunakan jalur resmi."],
];

export const levelPack1Tkp: (TkpSeed & { code: string })[] = tkpRows.map(([topic, q, opts, tips], i) => {
  const weights = [5, 4, 3, 2, 1] as const;
  const tuples = opts.map(([text, reason], k) => [text, weights[k], reason] as TkpOption);
  const rot = (i * 2 + 1) % 5;
  const arranged = [...tuples.slice(rot), ...tuples.slice(0, rot)] as [TkpOption, TkpOption, TkpOption, TkpOption, TkpOption];
  return {
    code: `TKP-L1-${String(i + 1).padStart(2, "0")}`, topic, diff: "sulit", q, options: arranged,
    explain: "Penilaian TKP didasarkan pada kesesuaian respons dengan nilai ASN (pelayanan, akuntabel, kolaboratif, adaptif, berintegritas). Respons yang solutif, proaktif, dan sesuai aturan mendapat bobot tertinggi.",
    tips,
  };
});
