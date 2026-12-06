import {
  BarChart3,
  BookOpenCheck,
  Clock4,
  FileText,
  LayoutGrid,
  Lightbulb,
  ListChecks,
  RefreshCcw,
  ShieldCheck,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { examDefaults } from "@/config/site";
import type { FaqItem, SubjectCode, Testimonial } from "@/types";

/**
 * Konten statis landing page.
 * Angka statistik saat ini mengikuti target bank soal awal (Tahap 3).
 * Setelah database terhubung, angka ini akan diambil langsung dari Supabase.
 */
export const stats = [
  { value: 110, suffix: "+", label: "Soal latihan original" },
  { value: 6, suffix: "", label: "Jenis paket simulasi" },
  { value: 21, suffix: "", label: "Topik materi" },
  { value: examDefaults.durationMinutes, suffix: " mnt", label: "Durasi simulasi penuh" },
];

export interface CategoryInfo {
  code: SubjectCode;
  name: string;
  questions: number;
  scoring: string;
  description: string;
  topics: string[];
  accent: string;
}

export const categories: CategoryInfo[] = [
  {
    code: "TWK",
    name: "Tes Wawasan Kebangsaan",
    questions: examDefaults.composition.TWK,
    scoring: "Benar 5 · Salah/kosong 0",
    description: "Mengukur penguasaan nilai kebangsaan, pilar negara, dan pemahaman sistem pemerintahan.",
    topics: ["Nasionalisme", "Integritas", "Bela negara", "Pilar negara", "Bahasa Indonesia", "Sejarah nasional", "Sistem pemerintahan"],
    accent: "from-navy-600 to-navy-800",
  },
  {
    code: "TIU",
    name: "Tes Intelegensia Umum",
    questions: examDefaults.composition.TIU,
    scoring: "Benar 5 · Salah/kosong 0",
    description: "Mengukur kemampuan verbal, numerik, figural, dan penalaran logis.",
    topics: ["Kemampuan verbal", "Analogi", "Silogisme", "Analitis", "Numerik", "Deret angka", "Figural", "Kemampuan logika"],
    accent: "from-navy-500 to-navy-700",
  },
  {
    code: "TKP",
    name: "Tes Karakteristik Pribadi",
    questions: examDefaults.composition.TKP,
    scoring: "Bobot pilihan 1–5",
    description: "Mengukur karakter dan perilaku kerja yang sesuai nilai-nilai ASN.",
    topics: ["Pelayanan publik", "Jejaring kerja", "Sosial budaya", "Teknologi informasi & komunikasi", "Profesionalisme", "Anti-radikalisme"],
    accent: "from-gold-500 to-gold-600",
  },
];

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const features: Feature[] = [
  { icon: LayoutGrid, title: "Antarmuka ala CAT", description: "Panel nomor soal, tanda ragu-ragu, dan navigasi cepat seperti suasana ujian sesungguhnya." },
  { icon: Clock4, title: "Timer berbasis server", description: "Hitung mundur akurat dengan peringatan saat waktu hampir habis dan selesai otomatis." },
  { icon: RefreshCcw, title: "Autosave jawaban", description: "Jawaban tersimpan otomatis dan tetap aman meski halaman tidak sengaja direfresh." },
  { icon: ListChecks, title: "Penilaian otomatis", description: "Skor TWK, TIU, dan TKP langsung dihitung lengkap dengan status passing grade." },
  { icon: Lightbulb, title: "Pembahasan lengkap", description: "Setiap soal dilengkapi penjelasan, tips, dan bobot tiap pilihan untuk TKP." },
  { icon: BarChart3, title: "Grafik perkembangan", description: "Pantau tren nilai dari waktu ke waktu dan temukan bagian yang perlu dilatih." },
  { icon: Trophy, title: "Leaderboard", description: "Bandingkan pencapaianmu dengan peserta lain tanpa membuka data pribadi." },
  { icon: BookOpenCheck, title: "Materi terstruktur", description: "Ringkasan materi, contoh soal, dan latihan mandiri untuk tiap topik." },
  { icon: ShieldCheck, title: "Aman & adil", description: "Kunci jawaban tidak dapat diakses selama ujian dan nilai dihitung di server." },
];

export const steps = [
  { icon: FileText, title: "Daftar gratis", description: "Buat akun dengan email dalam hitungan detik." },
  { icon: BookOpenCheck, title: "Pelajari materi", description: "Kuasai konsep TWK, TIU, dan TKP per topik." },
  { icon: LayoutGrid, title: "Kerjakan simulasi", description: "110 soal, 100 menit, suasana seperti CAT." },
  { icon: BarChart3, title: "Evaluasi hasil", description: "Baca pembahasan dan ulangi hingga siap." },
];

/**
 * Testimoni ilustrasi selama masa pengembangan.
 * Ganti dengan testimoni pengguna asli (dengan izin) sebelum peluncuran publik.
 */
export const testimonials: Testimonial[] = [
  {
    name: "Rina A.",
    role: "Pejuang CPNS · Lulusan S1 Akuntansi",
    initials: "RA",
    quote: "Panel nomor soal dan timernya bikin saya terbiasa mengatur waktu. Pembahasan TKP-nya jelas kenapa satu pilihan lebih tinggi bobotnya.",
  },
  {
    name: "Dimas P.",
    role: "Pejuang CPNS · Fresh graduate",
    initials: "DP",
    quote: "Paling suka grafik perkembangannya. Saya jadi tahu TIU numerik saya masih lemah dan fokus latihan di situ.",
  },
  {
    name: "Siti N.",
    role: "Pejuang CPNS · Guru honorer",
    initials: "SN",
    quote: "Bisa latihan per kategori di sela waktu mengajar. Tampilannya rapi dan enak dipakai di HP.",
  },
];

export const faqs: FaqItem[] = [
  {
    question: "Apakah SiapSKD merupakan situs resmi BKN?",
    answer:
      "Bukan. SiapSKD adalah platform latihan independen dan tidak berafiliasi dengan BKN maupun instansi pemerintah. Informasi resmi pendaftaran dan jadwal seleksi CPNS hanya diumumkan melalui portal resmi pemerintah seperti SSCASN BKN.",
  },
  {
    question: "Berapa jumlah soal dan durasi simulasi SKD?",
    answer:
      "Simulasi penuh berisi 110 soal: 30 TWK, 35 TIU, dan 45 TKP dengan durasi awal 100 menit. Komposisi dan durasi dapat disesuaikan administrator bila ketentuan resmi berubah.",
  },
  {
    question: "Bagaimana sistem penilaiannya?",
    answer:
      "Untuk TWK dan TIU, jawaban benar bernilai 5, sedangkan jawaban salah atau kosong bernilai 0. Untuk TKP, setiap pilihan memiliki bobot 1 sampai 5 sesuai kesesuaiannya dengan karakter ASN.",
  },
  {
    question: "Berapa passing grade CPNS 2027?",
    answer:
      "Nilai ambang batas CPNS 2027 belum ditetapkan sampai ada pengumuman resmi pemerintah. Di SiapSKD, passing grade dapat dikonfigurasi administrator dan akan disesuaikan dengan ketentuan resmi yang berlaku.",
  },
  {
    question: "Apakah soal-soalnya disalin dari ujian asli?",
    answer:
      "Tidak. Seluruh soal adalah soal original yang disusun khusus untuk latihan, mengikuti kisi-kisi dan pola materi SKD.",
  },
  {
    question: "Apa yang terjadi jika koneksi terputus saat ujian?",
    answer:
      "Jawaban disimpan otomatis secara berkala. Saat kamu kembali, ujian dapat dilanjutkan dengan jawaban terakhir yang tersimpan, dan sisa waktu tetap mengikuti waktu server.",
  },
];
