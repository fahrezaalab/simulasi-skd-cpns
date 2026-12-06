import { place, type KeyedSeed, type TkpSeed, type TkpOption } from "./types";

/**
 * Paket tambahan 1 untuk melengkapi bank soal per level (soal original, bukan soal ujian resmi).
 * EASY = konsep dasar, MASTER = multi-konsep dengan pengecoh yang masuk akal.
 */
type Row = [topic: string, diff: KeyedSeed["diff"], q: string, correct: string, wrongs: [string, string, string, string], explain: string, tips: string];

const twkRows: Row[] = [
  ["pilar-negara", "mudah", "Sekolah menyediakan waktu dan ruang bagi siswa dari setiap agama untuk beribadah sesuai keyakinannya. Kebijakan ini paling mencerminkan sila ....", "pertama: Ketuhanan Yang Maha Esa", ["kedua: Kemanusiaan yang adil dan beradab", "ketiga: Persatuan Indonesia", "keempat: Kerakyatan yang dipimpin oleh hikmat kebijaksanaan", "kelima: Keadilan sosial bagi seluruh rakyat Indonesia"], "Menjamin kebebasan beribadah sesuai keyakinan mencerminkan sila pertama dan Pasal 29 UUD 1945.", "Hubungkan kebijakan dengan nilai inti sila, bukan sekadar hafalan urutan."],
  ["pilar-negara", "mudah", "Panitia lomba menggabungkan tarian dari tiga daerah dalam satu pertunjukan tanpa menghilangkan ciri khas tiap tarian. Hal ini mencerminkan semboyan ....", "Bhinneka Tunggal Ika: berbeda-beda tetapi tetap satu", ["Tut Wuri Handayani: memberi dorongan dari belakang", "Gemah Ripah Loh Jinawi: makmur dan subur", "Mikul Dhuwur Mendhem Jero: menjunjung tinggi dan menyimpan dalam", "Sapta Prasetya: tujuh janji"], "Mempersatukan ragam budaya tanpa meniadakan identitas masing-masing adalah makna Bhinneka Tunggal Ika.", "Cocokkan makna semboyan dengan perilaku pada kasus."],
  ["sejarah-nasional", "mudah", "Seorang siswa menyusun linimasa menjelang 17 Agustus 1945. Peristiwa yang terjadi paling akhir pada tanggal 17 Agustus 1945 adalah ....", "pembacaan teks proklamasi di Pegangsaan Timur 56", ["peristiwa Rengasdengklok", "penyusunan teks proklamasi di rumah Laksamana Maeda pada dini hari", "sidang pertama PPKI yang mengesahkan UUD 1945", "ikrar Sumpah Pemuda"], "Teks disusun dini hari 17 Agustus lalu dibacakan pagi harinya; Rengasdengklok terjadi 16 Agustus, sidang PPKI pada 18 Agustus, dan Sumpah Pemuda pada 1928.", "Urutkan peristiwa berdasarkan tanggal."],
  ["sistem-pemerintahan", "mudah", "Sebuah peraturan menteri diduga bertentangan dengan undang-undang. Lembaga yudikatif yang berwenang mengujinya terhadap undang-undang adalah ....", "Mahkamah Agung", ["Mahkamah Konstitusi", "Komisi Yudisial", "Badan Pemeriksa Keuangan", "Dewan Perwakilan Daerah"], "Mahkamah Agung menguji peraturan di bawah undang-undang terhadap undang-undang; MK menguji undang-undang terhadap UUD.", "Bedakan objek pengujian MA dan MK."],
  ["bela-negara", "mudah", "Sebuah sekolah rutin mengadakan simulasi evakuasi gempa bagi seluruh warga sekolah. Kegiatan ini mencerminkan bela negara melalui ....", "kesiapsiagaan menghadapi ancaman nonmiliter seperti bencana", ["latihan perang antarsekolah", "pembatasan kegiatan belajar", "persaingan prestasi olahraga", "pengurangan jam pelajaran"], "Bela negara mencakup kesiapsiagaan terhadap berbagai ancaman, termasuk bencana alam.", "Ingat bela negara tidak hanya militer."],
  ["integritas", "mudah", "Seorang kasir menyadari pelanggan yang sudah pergi menerima kembalian berlebih Rp50.000. Tindakan yang paling sesuai integritas adalah ....", "mencatat selisih, melaporkannya kepada atasan, dan mengikuti prosedur pengembalian kepada pelanggan", ["mengambil selisih itu sebagai rezeki", "membagi selisih dengan rekan", "mengabaikan karena sudah terlanjur", "menutupi selisih dengan menaikkan harga barang berikutnya"], "Integritas menuntut kejujuran dan akuntabilitas atas selisih yang bukan hak sendiri.", "Cari jalur pencatatan dan pelaporan."],
  ["bahasa-indonesia", "mudah", "Kalimat pembuka surat dinas yang paling baku dan efektif adalah ....", "Dengan hormat, kami mengundang Bapak/Ibu menghadiri rapat koordinasi pada hari Senin.", ["Halo Pak/Bu, ikut rapat ya hari Senin.", "Dengan hormat, kami mengundang agar supaya Bapak/Ibu bisa hadir dalam rapat koordinasi hari Senin.", "Kami undang Anda ke rapat koordinasi tuh hari Senin.", "Dengan hormat kami mengundangkan Bapak/Ibu untuk menghadiri hadir rapat Senin."], "Kalimat pertama baku, lugas, dan tanpa pemborosan kata.", "Periksa kebakuan, kehematan, dan kesopanan."],
  ["sistem-pemerintahan", "mudah", "Sebuah program mencakup beberapa kabupaten dalam satu provinsi dan membutuhkan koordinasi. Pejabat yang memimpin pemerintahan daerah tingkat provinsi adalah ....", "gubernur", ["bupati", "wali kota", "camat", "lurah"], "Gubernur memimpin provinsi dan mengoordinasikan pemerintahan kabupaten atau kota di wilayahnya.", "Susun hierarki wilayah dari provinsi sampai desa."],
  ["nasionalisme", "mudah", "Seorang pelaku UMKM memilih bahan baku lokal berkualitas dan mempromosikan produknya ke pasar luar negeri. Sikap ini mencerminkan nasionalisme karena ....", "memajukan ekonomi dalam negeri sambil mengenalkan produk bangsa", ["menolak semua kerja sama internasional", "hanya mengejar keuntungan pribadi", "meniru produk luar tanpa ciri khas", "menghindari persaingan"], "Nasionalisme dapat diwujudkan lewat karya produktif yang mengangkat produk dan nama bangsa.", "Cari tindakan konstruktif, bukan menutup diri."],
  // MASTER
  ["sistem-pemerintahan", "sulit", "Pemerintah daerah menerbitkan peraturan yang mewajibkan izin khusus untuk komoditas yang tata niaganya telah diatur undang-undang nasional dan bertentangan dengan ketentuan tersebut. Pendekatan yang paling sesuai dengan hierarki peraturan perundang-undangan dan prinsip negara kesatuan adalah ....", "peraturan daerah tidak boleh bertentangan dengan peraturan yang lebih tinggi sehingga dapat diuji dan dibatalkan melalui mekanisme yang sah", ["peraturan daerah otomatis berlaku karena daerah memiliki otonomi penuh", "undang-undang gugur bila daerah berbeda pendapat", "masyarakat bebas memilih aturan mana yang diikuti", "peraturan daerah hanya dapat dibatalkan oleh pemerintah daerah lain"], "Otonomi daerah berjalan dalam kerangka NKRI; peraturan daerah tidak boleh bertentangan dengan peraturan yang lebih tinggi dan dapat diuji melalui mekanisme yang diatur hukum.", "Kaitkan otonomi dengan asas hierarki peraturan perundang-undangan."],
  ["integritas", "sulit", "Atasan meminta Anda mengubah laporan realisasi anggaran agar tampak sesuai target, padahal ada selisih akibat kendala lapangan. Anda juga takut dicap tidak loyal. Langkah yang paling mencerminkan integritas dan profesionalisme adalah ....", "menyampaikan data apa adanya disertai analisis kendala dan usulan perbaikan, serta memakai saluran pengaduan bila tekanan berlanjut", ["menuruti permintaan karena atasan bertanggung jawab penuh", "mengubah sebagian angka agar selisihnya kecil", "diam-diam menyebarkan selisih itu ke rekan kantor", "mengajukan cuti agar tidak terlibat"], "Integritas menuntut kejujuran data. Loyalitas kepada institusi berarti membantu atasan mengambil keputusan berdasarkan fakta, bukan memanipulasi laporan.", "Cari jawaban yang jujur, solutif, dan menyediakan jalur resmi."],
];

const tiuRows: Row[] = [
  ["numerik", "mudah", "Gudang menerima 25 dus pada pagi hari dan 17 dus pada siang hari, lalu 12 dus dikirim pada sore hari. Dus yang tersisa dari penerimaan hari itu adalah ....", "30", ["24", "28", "32", "42"], "25 + 17 = 42, lalu 42 − 12 = 30.", "Kerjakan dari kiri ke kanan sesuai urutan kejadian."],
  ["numerik", "mudah", "Dinas memesan 8 paket alat tulis dan tiap paket berisi 3 pensil seharga Rp2.500 per pensil. Biaya seluruh pensil adalah ....", "Rp60.000", ["Rp20.000", "Rp48.000", "Rp66.000", "Rp75.000"], "8 × 3 = 24 pensil; 24 × 2.500 = 60.000.", "Hitung jumlah satuan dahulu, lalu kalikan harga."],
  ["deret-angka", "mudah", "Jumlah laporan yang diselesaikan tim tiap bulan berpola 3, 6, 9, 12, .... Jika pola berlanjut, jumlah laporan pada bulan keenam adalah ....", "18", ["15", "16", "20", "24"], "Tiap bulan bertambah 3: bulan kelima 15 dan bulan keenam 18.", "Cari beda tetap pada deret."],
  ["analogi", "mudah", "Pilot : pesawat = masinis : ....", "kereta", ["rel", "penumpang", "stasiun", "tiket"], "Pilot mengemudikan pesawat; masinis mengemudikan kereta (profesi dan sarana yang dikendalikan).", "Tentukan hubungan pasangan pertama lalu terapkan pada yang kedua."],
  ["kemampuan-verbal", "mudah", "Setelah evaluasi, proses perizinan dinilai efisien. Pernyataan yang paling sesuai maknanya adalah proses itu ....", "tepat guna dan hemat sumber daya", ["boros waktu dan biaya", "sulit dilakukan", "tidak teratur", "berlebihan"], "Efisien berarti mencapai hasil dengan penggunaan waktu, tenaga, dan biaya yang tepat.", "Pahami makna kata dalam konteks."],
  ["silogisme", "mudah", "Semua laporan yang lengkap diarsipkan. Laporan triwulan kedua lengkap. Kesimpulan yang tepat adalah ....", "laporan triwulan kedua diarsipkan", ["laporan triwulan kedua tidak diarsipkan", "semua laporan yang diarsipkan lengkap", "laporan triwulan kedua tidak lengkap", "sebagian laporan lengkap tidak diarsipkan"], "Premis umum berlaku bagi anggota kelompoknya.", "Gunakan pola: semua A adalah B, C adalah A, maka C adalah B."],
  ["numerik", "mudah", "Dari 150 pemohon, 20% memilih layanan daring dan sisanya datang langsung. Pemohon yang datang langsung berjumlah ....", "120", ["30", "100", "125", "130"], "20% × 150 = 30 daring; 150 − 30 = 120 datang langsung.", "Hitung bagian yang diminta setelah mengurangi."],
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
