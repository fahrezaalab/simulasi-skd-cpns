import { tiuHots } from "./tiu-hots";
import { place, type KeyedSeed } from "./types";

type Row = [topic: string, diff: KeyedSeed["diff"], q: string, correct: string, wrongs: [string, string, string, string], explain: string, tips: string];
/** Baris dengan urutan opsi tetap (mis. angka berurutan): [topic, diff, q, options, keyIndex, explain, tips] */
type Fixed = [topic: string, diff: KeyedSeed["diff"], q: string, options: [string, string, string, string, string], key: 0 | 1 | 2 | 3 | 4, explain: string, tips: string];

const legacy: (Row | Fixed)[] = [
  // ---- Kemampuan verbal (5)
  ["kemampuan-verbal", "sedang", "Sinonim kata PARADIGMA adalah ....",
    "kerangka berpikir", ["teori usang", "pertentangan pendapat", "penemuan baru", "kebiasaan buruk"],
    "Paradigma berarti model, pola, atau kerangka berpikir yang digunakan untuk memahami sesuatu.", "Untuk sinonim, cari kata yang dapat menggantikan kata soal dalam kalimat tanpa mengubah makna."],
  ["kemampuan-verbal", "mudah", "Antonim kata TRANSPARAN adalah ....",
    "tertutup", ["jelas", "terbuka", "nyata", "bening"],
    "Transparan berarti terbuka dan jelas (tembus pandang). Lawan katanya adalah tertutup atau buram.", "Waspadai pilihan yang sebenarnya sinonim (jelas, terbuka, nyata, bening)."],
  ["kemampuan-verbal", "mudah", "Sinonim kata AKURAT adalah ....",
    "tepat", ["samar", "kasar", "cepat", "singkat"],
    "Akurat berarti teliti, cermat, dan tepat.", "Akurat berkaitan dengan ketepatan, bukan kecepatan."],
  ["kemampuan-verbal", "sedang", "Antonim kata PROGRESIF adalah ....",
    "mundur", ["maju", "berkembang", "aktif", "cepat"],
    "Progresif berarti bergerak maju atau berkembang. Antonimnya adalah regresif atau mundur.", "Awalan pro- berarti maju, re- pada regresif berarti kembali atau mundur."],
  ["kemampuan-verbal", "sulit", "Layanan publik digital memangkas waktu antre dan biaya. Namun, manfaat ini belum dirasakan merata karena sebagian warga belum terbiasa memakai gawai dan jaringan internet di sejumlah daerah masih terbatas. Karena itu, perluasan jaringan dan pelatihan literasi digital perlu berjalan bersama pengembangan aplikasi.\n\nKesimpulan yang paling tepat dari bacaan di atas adalah ....",
    "digitalisasi layanan publik perlu disertai pemerataan jaringan dan literasi digital agar manfaatnya merata", ["layanan publik digital sebaiknya dihentikan sampai semua warga siap", "aplikasi layanan publik lebih penting daripada jaringan internet", "warga yang belum terbiasa memakai gawai tidak memerlukan layanan digital", "layanan publik digital hanya bermanfaat bagi warga perkotaan"],
    "Bacaan menyebut manfaat, hambatan (literasi dan jaringan), lalu solusi: jaringan dan pelatihan berjalan bersama aplikasi.", "Kesimpulan biasanya ada pada kalimat penutup yang berisi solusi atau penegasan."],

  // ---- Analogi (4)
  ["analogi", "mudah", "Dokter : rumah sakit = ....",
    "guru : sekolah", ["guru : murid", "guru : buku", "guru : ujian", "guru : mengajar"],
    "Hubungannya adalah profesi dan tempat kerja utamanya.", "Tentukan dulu hubungan pasangan pertama, lalu uji pada setiap pilihan."],
  ["analogi", "sedang", "Panas : dingin = ....",
    "tinggi : rendah", ["cepat : kilat", "basah : air", "kuat : tangguh", "gelap : malam"],
    "Hubungannya adalah antonim (lawan kata). Tinggi lawan katanya rendah.", "Jika kedua kata berlawanan, cari pasangan yang juga berlawanan."],
  ["analogi", "mudah", "Mata : melihat = ....",
    "telinga : mendengar", ["telinga : suara", "telinga : kepala", "telinga : bunyi", "telinga : tuli"],
    "Hubungannya adalah alat indra dan fungsinya.", "Pastikan urutan pasangan konsisten: alat lalu fungsi."],
  ["analogi", "sedang", "Padi : beras = ....",
    "tebu : gula", ["ikan : laut", "petani : sawah", "buku : perpustakaan", "air : sungai"],
    "Hubungannya adalah bahan dan hasil olahannya. Padi diolah menjadi beras, tebu diolah menjadi gula.", "Hubungan bahan dan hasil olahan sering muncul pada soal analogi."],

  // ---- Silogisme (4)
  ["silogisme", "mudah", "Semua ASN adalah warga negara Indonesia. Budi adalah ASN. Kesimpulan yang tepat adalah ....",
    "Budi adalah warga negara Indonesia", ["Budi bukan warga negara Indonesia", "Semua warga negara Indonesia adalah ASN", "Sebagian warga negara Indonesia bukan Budi", "Budi mungkin bukan ASN"],
    "Budi termasuk kelompok ASN, dan seluruh ASN adalah WNI, sehingga Budi adalah WNI.", "Gambar diagram lingkaran: lingkaran ASN berada di dalam lingkaran WNI."],
  ["silogisme", "sedang", "Semua pelajar rajin membaca. Sebagian pelajar adalah atlet. Kesimpulan yang tepat adalah ....",
    "Sebagian atlet rajin membaca", ["Semua atlet rajin membaca", "Tidak ada atlet yang rajin membaca", "Semua pelajar adalah atlet", "Sebagian atlet bukan pelajar"],
    "Atlet yang juga pelajar pasti rajin membaca, tetapi tidak semua atlet termasuk pelajar. Jadi hanya sebagian atlet yang pasti rajin membaca.", "Hubungan 'sebagian' tidak dapat diubah menjadi 'semua'."],
  ["silogisme", "sedang", "Jika hujan turun, maka jalan basah. Jalan tidak basah. Kesimpulan yang tepat adalah ....",
    "hujan tidak turun", ["hujan turun", "jalan kering karena hujan", "mungkin hujan turun", "tidak ada kesimpulan"],
    "Ini adalah modus tollens: jika p maka q; tidak q; maka tidak p.", "Modus ponens: p maka q, p benar, maka q. Modus tollens: p maka q, q salah, maka p salah."],
  ["silogisme", "mudah", "Tidak ada pejabat yang boleh menerima gratifikasi. Andi adalah seorang pejabat. Kesimpulan yang tepat adalah ....",
    "Andi tidak boleh menerima gratifikasi", ["Andi boleh menerima gratifikasi", "Sebagian pejabat boleh menerima gratifikasi", "Andi bukan pejabat", "Semua orang tidak boleh menerima gratifikasi"],
    "Karena Andi termasuk kelompok pejabat, dan kelompok itu tidak boleh menerima gratifikasi, maka Andi tidak boleh menerima gratifikasi.", "Premis berbentuk 'tidak ada' berlaku untuk setiap anggota kelompok."],

  // ---- Analitis (4)
  ["analitis", "sedang", "Empat orang (P, Q, R, S) duduk berjajar dari kiri ke kanan. P duduk tepat di sebelah kiri Q. R tidak duduk di ujung. S duduk di ujung kanan. Siapa yang duduk di posisi kedua dari kiri?",
    "Q", ["P", "R", "S", "tidak dapat ditentukan"],
    "S di posisi 4. R tidak di ujung, jadi R di posisi 2 atau 3. P dan Q harus berdampingan (P di kiri Q): jika P=2 dan Q=3 maka R harus di posisi 1 (ujung), tidak boleh. Jadi P=1, Q=2, R=3, S=4.", "Mulai dari syarat yang paling pasti (S di ujung kanan), lalu uji kemungkinan sisanya."],
  ["analitis", "sulit", "Lima petugas (Ani, Beni, Citra, Dedi, Eka) masing-masing piket satu hari dari Senin sampai Jumat. Ani piket hari Senin. Citra piket hari Rabu. Dedi piket tepat satu hari sebelum Citra. Eka tidak piket hari Jumat. Beni piket pada hari ....",
    "Jumat", ["Selasa", "Rabu", "Kamis", "Senin"],
    "Senin=Ani, Rabu=Citra, Selasa=Dedi. Sisa Kamis dan Jumat untuk Beni dan Eka. Eka tidak Jumat, jadi Eka Kamis dan Beni Jumat.", "Susun tabel hari dan isi dari syarat yang pasti."],
  ["analitis", "sedang", "Raka, Sinta, dan Tomi berprofesi sebagai guru, dokter, dan insinyur (belum tentu berurutan). Raka bukan dokter. Sinta bukan guru dan bukan dokter. Tomi bukan insinyur. Profesi Tomi adalah ....",
    "dokter", ["guru", "insinyur", "guru atau dokter", "tidak dapat ditentukan"],
    "Sinta bukan guru dan bukan dokter, jadi Sinta insinyur. Raka bukan dokter dan insinyur sudah terpakai, jadi Raka guru. Tomi adalah dokter.", "Gunakan eliminasi: tentukan orang yang pilihannya paling sedikit lebih dulu."],
  ["analitis", "mudah", "Adi lebih tinggi daripada Budi, Budi lebih tinggi daripada Cici, Dedi lebih pendek daripada Cici tetapi lebih tinggi daripada Eko. Siapa yang paling pendek?",
    "Eko", ["Dedi", "Cici", "Budi", "Adi"],
    "Urutan dari tertinggi: Adi > Budi > Cici > Dedi > Eko.", "Tuliskan urutan dengan tanda >, lalu sisipkan setiap syarat."],

  // ---- Numerik (5)
  ["numerik", "mudah", "Hasil dari 25% dari 480 ditambah 15% dari 200 adalah ....",
    ["120", "130", "140", "150", "160"], 3,
    "25% x 480 = 120; 15% x 200 = 30; jumlah = 150.", "Ubah persen menjadi pecahan: 25% = 1/4, 15% = 3/20."],
  ["numerik", "mudah", "Sebuah mobil menempuh jarak 180 km dalam waktu 2,5 jam. Kecepatan rata-rata mobil tersebut adalah ... km/jam.",
    ["56", "60", "64", "68", "72"], 4,
    "Kecepatan = jarak / waktu = 180 / 2,5 = 72 km/jam.", "Kecepatan = jarak dibagi waktu."],
  ["numerik", "sedang", "Uang Ani dan Beni berbanding 3 : 5. Jika jumlah uang mereka Rp640.000, maka uang Beni adalah ....",
    ["Rp375.000", "Rp400.000", "Rp420.000", "Rp450.000", "Rp480.000"], 1,
    "Total perbandingan 3 + 5 = 8. Uang Beni = 5/8 x 640.000 = 400.000.", "Jumlahkan bagian perbandingan, lalu kalikan dengan total."],
  ["numerik", "sedang", "Enam orang dapat menyelesaikan suatu pekerjaan dalam 12 hari. Jika pekerjaan itu dikerjakan 9 orang dengan kemampuan yang sama, waktu yang dibutuhkan adalah ... hari.",
    ["6", "7", "8", "9", "10"], 2,
    "Total beban kerja = 6 x 12 = 72 orang-hari. Dengan 9 orang: 72 / 9 = 8 hari.", "Soal pekerjaan adalah perbandingan berbalik nilai: orang lebih banyak, waktu lebih singkat."],
  ["numerik", "sulit", "Harga sebuah barang Rp250.000. Barang itu didiskon 20%, kemudian mendapat diskon tambahan 10% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ....",
    ["Rp175.000", "Rp180.000", "Rp185.000", "Rp190.000", "Rp200.000"], 1,
    "Setelah diskon pertama: 250.000 x 0,8 = 200.000. Setelah diskon kedua: 200.000 x 0,9 = 180.000.", "Diskon bertingkat tidak dijumlahkan (20% + 10% = 30% salah), tetapi dikalikan berurutan."],

  // ---- Deret angka (5)
  ["deret-angka", "mudah", "2, 6, 18, 54, ...",
    ["162", "168", "172", "180", "216"], 0,
    "Setiap suku dikalikan 3: 54 x 3 = 162.", "Cek dulu selisih, lalu perbandingan antar suku."],
  ["deret-angka", "sedang", "3, 5, 9, 15, 23, ...",
    ["30", "31", "32", "33", "34"], 3,
    "Selisihnya 2, 4, 6, 8, sehingga selisih berikutnya 10: 23 + 10 = 33.", "Jika selisihnya ikut berpola, lihat selisih tingkat dua."],
  ["deret-angka", "mudah", "1, 4, 9, 16, 25, ...",
    ["36", "38", "42", "49", "64"], 0,
    "Deret bilangan kuadrat: 1², 2², 3², 4², 5², sehingga berikutnya 6² = 36.", "Kenali bilangan kuadrat sampai 20²."],
  ["deret-angka", "sedang", "5, 8, 6, 9, 7, 10, ...",
    ["8", "9", "11", "12", "13"], 0,
    "Ada dua pola bergantian: +3, -2, +3, -2, .... Setelah 10 adalah -2, yaitu 8.", "Jika deret naik-turun, curigai pola selang-seling atau dua deret tersusun."],
  ["deret-angka", "sedang", "2, 3, 5, 8, 12, 17, ...",
    ["19", "20", "21", "22", "23"], 4,
    "Selisihnya 1, 2, 3, 4, 5, sehingga selisih berikutnya 6: 17 + 6 = 23.", "Tuliskan selisih antarsuku di bawah deret."],

  // ---- Figural (4) (disajikan dengan simbol teks)
  ["figural", "mudah", "Perhatikan pola: ▲ ■ ● ▲ ■ ● ▲ ■ ... Simbol berikutnya adalah ....",
    ["▲", "■", "◆", "★", "●"], 4,
    "Pola berulang tiga simbol (▲ ■ ●). Setelah ▲ ■ berikutnya adalah ●.", "Cari kelompok pola yang berulang."],
  ["figural", "sedang", "Sebuah anak panah berputar 90° searah jarum jam pada tiap langkah: ↑, →, ↓, ←, ↑, →, ... Gambar berikutnya adalah ....",
    ["↑", "→", "←", "↓", "↗"], 3,
    "Urutan putaran: ↑ → ↓ ← berulang. Setelah → adalah ↓.", "Putaran 90° searah jarum jam: atas, kanan, bawah, kiri."],
  ["figural", "sedang", "Bangun datar disusun dengan jumlah sisi bertambah satu setiap langkah: segitiga, segi empat, segi lima, segi enam, ... Bangun berikutnya adalah ....",
    ["segi delapan", "segi tujuh", "segi sembilan", "lingkaran", "segi empat"], 1,
    "Jumlah sisi: 3, 4, 5, 6, sehingga berikutnya 7, yaitu segi tujuh.", "Hitung perubahan jumlah sisi atau titik tiap langkah."],
  ["figural", "sulit", "Pola titik pada gambar ke-1 sampai ke-4 berturut-turut berjumlah 1, 3, 6, 10 titik (tersusun segitiga). Jumlah titik pada gambar ke-6 adalah ....",
    ["15", "18", "20", "21", "28"], 3,
    "Bilangan segitiga: 1, 3, 6, 10, 15, 21. Selisih bertambah 2, 3, 4, 5, 6. Gambar ke-6 berjumlah 21 titik.", "Rumus bilangan segitiga: n(n+1)/2. Untuk n = 6: 6x7/2 = 21."],

  // ---- Kemampuan logika (4)
  ["kemampuan-logika", "sedang", "Semua pegawai yang disiplin mendapat penghargaan. Rina tidak mendapat penghargaan. Kesimpulan yang tepat adalah ....",
    "Rina tidak disiplin", ["Rina disiplin", "Rina mungkin disiplin", "Semua pegawai tidak mendapat penghargaan", "Penghargaan hanya untuk pegawai senior"],
    "Disiplin → mendapat penghargaan. Rina tidak mendapat penghargaan, maka Rina pasti tidak disiplin (kontraposisi).", "Kontraposisi: jika p → q, maka tidak q → tidak p."],
  ["kemampuan-logika", "sulit", "Jika harga BBM naik, maka biaya transportasi naik. Biaya transportasi naik. Kesimpulan yang tepat adalah ....",
    "tidak dapat disimpulkan apakah harga BBM naik", ["harga BBM pasti naik", "harga BBM pasti tidak naik", "harga BBM turun", "biaya transportasi tidak dipengaruhi apa pun"],
    "Menyimpulkan penyebab dari akibat adalah kekeliruan (mengafirmasi konsekuen). Biaya transportasi bisa naik karena sebab lain.", "p → q dan q benar tidak berarti p benar."],
  ["kemampuan-logika", "mudah", "Ingkaran dari pernyataan 'Semua peserta lulus ujian' adalah ....",
    "ada peserta yang tidak lulus ujian", ["semua peserta tidak lulus ujian", "tidak ada peserta yang lulus ujian", "ada peserta yang lulus ujian", "sebagian peserta lulus ujian"],
    "Ingkaran 'semua' adalah 'ada yang tidak'. Hanya dibutuhkan satu contoh yang tidak lulus untuk menyangkal pernyataan itu.", "Ingkaran 'semua' = 'ada yang tidak'; ingkaran 'ada' = 'tidak ada'."],
  ["kemampuan-logika", "sedang", "Di sebuah kantor terdapat 40 pegawai. Sebanyak 25 orang menguasai bahasa Inggris, 20 orang menguasai bahasa Mandarin, dan 5 orang tidak menguasai keduanya. Pegawai yang menguasai kedua bahasa berjumlah ... orang.",
    ["5", "10", "12", "15", "20"], 1,
    "Yang menguasai minimal satu bahasa = 40 - 5 = 35. Rumus gabungan: 25 + 20 - x = 35, maka x = 10.", "Gunakan rumus n(A∪B) = n(A) + n(B) - n(A∩B)."],
];

const HOTS_TOPICS = new Set(tiuHots.map((r) => r[0]));
const TOPIC_ORDER = ["kemampuan-verbal", "analogi", "silogisme", "analitis", "numerik", "deret-angka", "figural", "kemampuan-logika"];
/** Topik yang sudah di-upgrade memakai versi HOTS; topik lain (analogi, figural) tetap versi awal. */
const mixed: (Row | Fixed)[] = TOPIC_ORDER.flatMap((topic) => (HOTS_TOPICS.has(topic) ? tiuHots : legacy).filter((r) => r[0] === topic));

export const tiuSeeds: (KeyedSeed & { code: string })[] = mixed.map((row, i) => {
  const [topic, diff, q, a, b, explain, tips] = row as [string, KeyedSeed["diff"], string, unknown, unknown, string, string];
  let options: KeyedSeed["options"];
  let key: KeyedSeed["key"];
  if (Array.isArray(a)) {
    options = a as KeyedSeed["options"];
    key = b as KeyedSeed["key"];
  } else {
    ({ options, key } = place(a as string, b as [string, string, string, string], i));
  }
  return { code: `TIU-${String(i + 1).padStart(3, "0")}`, topic, diff, q, options, key, explain, tips };
});
