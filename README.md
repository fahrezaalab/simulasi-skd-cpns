# SiapSKD — Simulasi SKD CPNS 2027

Platform belajar dan simulasi Seleksi Kompetensi Dasar (SKD) CPNS berbasis CAT.
Platform latihan independen, **tidak berafiliasi dengan BKN** atau instansi pemerintah mana pun.

## Status pengerjaan

| Tahap | Cakupan | Status |
|---|---|---|
| 1 | Setup project & landing page | ✅ Selesai |
| 2 | Registrasi, login, dashboard peserta | ✅ Selesai |
| 3 | Database & bank soal | ✅ Selesai |
| 4 | Paket simulasi | ✅ Selesai |
| 5 | Halaman ujian CAT | ✅ Selesai |
| 6 | Penilaian & hasil ujian | ✅ Selesai |
| 7 | Pembahasan & leaderboard | ✅ Selesai |
| Tambahan | Modul SKB Pranata Komputer Ahli, Materi, soal SKD HOTS | ✅ Selesai |
| 8 | Dashboard administrator | ✅ Selesai |
| 9 | Testing & deployment | ✅ Selesai (lihat `docs/`) |

## Teknologi

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Lucide React · Recharts · PostgreSQL (Neon) · Drizzle ORM · Better Auth · Vercel

## Menjalankan secara lokal

Prasyarat: **Node.js 20.12+** (disarankan 22 LTS), npm, dan database PostgreSQL (disarankan Neon, gratis).

### 1. Buat database di Neon
1. Buka https://console.neon.tech dan masuk (GitHub/Google).
2. **Create project** → nama `simulasi-skd`, region **Singapore**.
3. Klik **Connect**, salin teks yang diawali `postgresql://...` (connection string).

### 2. Siapkan project
```bash
npm install
cp .env.example .env.local     # lalu isi DATABASE_URL dan BETTER_AUTH_SECRET
npm run db:setup               # membuat semua tabel + mengisi 110 soal contoh (migrate + seed)
npm run dev
```
Buka http://localhost:3000.

Membuat `BETTER_AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Perintah lain:

```bash
npm run build           # build produksi
npm start               # menjalankan hasil build
npm run lint            # pemeriksaan kode
npm run db:generate     # buat file migrasi baru setelah mengubah src/db/schema.ts
npm run db:migrate      # terapkan migrasi ke database
npm run db:seed         # isi/ perbarui bank soal contoh, topik, pengaturan, paket awal (aman diulang)
npm run db:setup        # db:migrate lalu db:seed
npm run db:studio       # lihat isi database di browser
npm run db:make-admin -- email@contoh.id   # jadikan akun sebagai admin
```

> `.env.local` berisi password database dan tidak pernah di-commit. Jangan membagikannya.

### Email lupa password
- **Lokal:** biarkan `SMTP_HOST` kosong. Tautan reset dicetak di terminal tempat `npm run dev` berjalan.
- **Produksi:** isi `SMTP_*` dan `EMAIL_FROM` di `.env.example` (mis. Gmail App Password, Brevo, atau Resend SMTP).

## Database & bank soal (Tahap 3)

Skema (Drizzle, `src/db/schema.ts`) mencakup: `users` (profil digabung di sini), `sessions`/`accounts`/`verifications` (Better Auth), `subjects`, `topics`, `questions`, `question_options`, `media`, `exam_packages`, `exam_package_questions`, `exam_sessions`, `exam_answers`, `exam_results`, dan `system_settings`, lengkap dengan foreign key.

**Data contoh** (`npm run db:seed`): 30 soal TWK, 35 soal TIU, 45 soal TKP, seluruhnya soal original untuk latihan, masing-masing dengan 5 pilihan, pembahasan, tips, topik, dan tingkat kesulitan. Soal TKP memiliki bobot 1 sampai 5 beserta alasan tiap pilihan. Seed juga membuat 21 topik, pengaturan awal, dan 4 paket awal (Full Test, Latihan TWK, TIU, TKP). Seed dapat dijalankan berulang tanpa menggandakan data, dan tidak menimpa pengaturan yang sudah diubah admin.

**Penilaian:** setiap pilihan menyimpan `weight`. TWK/TIU: benar = 5, salah = 0. TKP: 1 sampai 5. Kunci jawaban, bobot, dan alasan hanya dibaca oleh kode server; halaman ujian (Tahap 5) tidak akan mengirimnya ke peserta sebelum ujian selesai.

**Passing grade:** disimpan di `system_settings.passing_grade` sebagai nilai awal yang dapat diubah admin. Ambang batas CPNS 2027 belum ditetapkan, jadi nilai awal hanya contoh.

### Manajemen bank soal (admin)
Masuk sebagai admin (`npm run db:make-admin -- email`), lalu buka `/admin/soal`:
- Daftar soal dengan pencarian, filter kategori/tingkat/status, dan paginasi
- Tambah, edit, dan hapus soal (TWK/TIU: satu kunci; TKP: bobot 1-5 + alasan)
- Upload gambar soal figural (PNG/JPEG/GIF/WEBP, maks 1 MB; tipe dicek dari isi berkas)
- Impor massal dari Excel di `/admin/soal/import` (templat dapat diunduh; semua baris divalidasi dulu, jika ada yang salah tidak ada yang disimpan)
- Soal yang sudah dipakai pada paket/ujian tidak dapat dihapus; nonaktifkan saja

## Paket simulasi (Tahap 4)

- Peserta: `/paket` menampilkan paket aktif (jumlah soal, durasi, komposisi TWK/TIU/TKP) dengan filter jenis, dan `/paket/[slug]` menampilkan detail serta aturan. Tombol mulai ujian aktif di Tahap 5.
- Admin: `/admin/paket` untuk menambah, mengedit, mengaktifkan/menonaktifkan, dan menghapus paket, termasuk memilih soal dari bank soal, durasi, acak soal/pilihan, dan tingkat kesulitan.
- Hanya soal aktif yang dihitung dan tampil saat ujian. Paket yang sudah pernah dikerjakan tidak bisa dihapus; nonaktifkan saja.
- Tidak ada migrasi baru: tabel paket sudah dibuat di Tahap 3.

## Ujian CAT (Tahap 5)

- Mulai dari `/paket/[slug]`. Server membuat sesi (`exam_sessions`) dengan urutan soal tersimpan dan batas waktu `expires_at` dari jam server. Menutup atau me-refresh halaman tidak menghentikan atau mengulang ujian.
- `/ujian/[sessionId]`: soal dengan pilihan A-E, panel nomor (dijawab / belum / ragu-ragu), timer dari waktu server, autosave setiap jawaban, tombol Kosongkan dan Ragu-ragu, pintasan keyboard (panah, A-E), konfirmasi sebelum selesai, mode layar penuh opsional.
- Kunci jawaban, bobot, alasan, dan pembahasan tidak pernah dikirim ke browser selama ujian. Server juga menolak jawaban setelah waktu habis dan memastikan soal/pilihan milik sesi itu.
- Waktu habis atau tombol Selesai menyelesaikan sesi sekali saja (update bersyarat + `exam_results.session_id` unik), jadi klik ganda tidak membuat hasil ganda.
- `/hasil/[sessionId]` baru ringkasan nilai dasar; analisis lengkap dan passing grade di Tahap 6.
- Tanpa migrasi baru.

## Penilaian dan hasil (Tahap 6)

- Nilai dihitung di server saat ujian selesai: TWK/TIU benar = 5 (salah/kosong = 0), TKP memakai bobot 1-5 per pilihan. Hasil disimpan di `exam_results` (satu hasil per sesi).
- Status passing grade dibandingkan dengan pengaturan `passing_grade` di tabel `system_settings` (nilai awal hanya contoh; ketetapan CPNS 2027 belum ada). Status keseluruhan hanya untuk paket yang memuat TWK, TIU, dan TKP; latihan per kategori menampilkan status per subtes.
- `/hasil/[sessionId]`: nama, tanggal, durasi, nilai per subtes dan total, benar/salah/kosong, grafik nilai vs ambang batas, tombol Ulangi Simulasi, dan Unduh/Cetak PDF (dialog cetak browser, pilih "Simpan sebagai PDF"). Tombol pembahasan aktif di Tahap 7.
- Dashboard memakai hasil nyata: riwayat dengan tautan Detail, rata-rata, rekor, dan capaian per subtes (hanya dari ujian yang memuat subtes itu).
- Tanpa migrasi baru.

## Pembahasan dan leaderboard (Tahap 7)

- `/hasil/[sessionId]/pembahasan`: soal, lima pilihan (urutan sama dengan saat ujian), kunci jawaban, jawabanmu, status benar/salah/kosong, alasan tiap pilihan, pembahasan, dan tips. Untuk TKP ditampilkan bobot tiap pilihan dan poin yang didapat. Ada filter (semua, benar, salah, kosong, ragu-ragu) dan navigasi nomor. Halaman hanya terbuka untuk pemilik sesi yang sudah selesai; selama ujian berlangsung peserta dikembalikan ke ruang ujian. Bentuk datanya (`src/lib/review/types.ts`) netral terhadap jenis ujian agar bisa dipakai ulang modul SKB.
- `/leaderboard` (publik): nilai terbaik tiap peserta, filter jenis simulasi (lengkap, TWK, TIU, TKP) dan periode (semua, bulan ini, minggu ini, zona waktu WIB). Seri dipecah durasi tercepat. Nama disingkat ("Sari P."), email tidak pernah tampil, dan peserta bisa menyembunyikan namanya sendiri.
- Ada migrasi baru (`0002_leaderboard_visibility`: kolom `users.show_on_leaderboard`). Jalankan `npm run db:setup` (atau `npm run db:migrate`) setelah menarik branch ini.

## Autentikasi (Tahap 2)

Better Auth (email + password) dengan sesi di database PostgreSQL, lewat Drizzle ORM.

| Rute | Fungsi |
|---|---|
| `/daftar` | Registrasi (nama lengkap, email, password, konfirmasi) |
| `/login` | Masuk; mendukung `?next=` untuk kembali ke halaman tujuan |
| `/lupa-password` | Kirim tautan reset password |
| `/reset-password` | Atur password baru (dari tautan email) |
| `/dashboard` | Dashboard peserta (wajib login) |
| `/api/auth/*` | Endpoint Better Auth |

Keamanan:
- Password di-hash (scrypt) oleh Better Auth; tidak pernah disimpan sebagai teks asli.
- Validasi input di browser **dan** di server (Server Action) dengan skema Zod yang sama.
- Tanpa RLS: seluruh akses data lewat server. Setiap halaman/aksi terproteksi memanggil `requireUser()` atau `requireAdmin()` (`src/lib/auth/session.ts`), dan query selalu difilter `user_id` dari sesi.
- `src/proxy.ts` mengalihkan tamu tanpa cookie sesi dari `/dashboard`, `/ujian`, `/hasil`, `/profil`, `/admin` (cek cepat; validasi sebenarnya di server).
- Kolom `role` dan `is_active` tidak bisa diisi dari request pengguna (`input: false`). Role selalu `peserta` saat mendaftar.
- Akun nonaktif (`is_active = false`) tidak bisa membuat sesi.
- Token reset berlaku 1 jam, sekali pakai, dan semua sesi lama dicabut setelah password diganti.
- Rate limit bawaan pada endpoint auth; parameter `next` dicek agar tidak bisa dipakai untuk open redirect.

## Struktur folder

```
src/
├── app/                  # Rute (App Router)
│   ├── (auth)/           # Daftar, masuk, lupa & reset password + Server Actions
│   ├── (peserta)/        # Area peserta (wajib login): dashboard
│   ├── api/auth/         # Handler Better Auth
│   ├── materi            # Materi SKD dan SKB
│   ├── paket, ujian, hasil, leaderboard
│   ├── (admin)/admin     # Dashboard, soal, paket, pengguna, hasil, pengaturan
│   ├── layout.tsx        # Font, metadata
│   ├── page.tsx          # Landing page
│   └── globals.css       # Tema warna (navy, biru, emas)
├── components/
│   ├── ui/               # Komponen dasar reusable (Button, Container, Logo, ...)
│   ├── layout/           # Navbar, Footer, ComingSoon
│   ├── auth/             # Form & field autentikasi
│   ├── dashboard/        # Shell, kartu statistik, grafik, tabel riwayat
│   └── landing/          # Section landing page
├── config/site.ts        # Identitas platform & konfigurasi ujian awal
├── data/landing.ts       # Konten statis landing (kategori, fitur, FAQ, ...)
├── lib/
│   ├── email.ts          # Pengiriman email (SMTP)
│   ├── auth/             # Better Auth, helper sesi (requireUser, requireAdmin)
│   ├── data/             # Akses data (dashboard)
│   ├── validation/       # Skema Zod
│   └── utils.ts
└── types/                # Tipe TypeScript bersama
src/db/                   # Skema Drizzle & koneksi PostgreSQL
drizzle/                  # File migrasi SQL (dibuat drizzle-kit)
scripts/                  # Skrip bantu (db:make-admin)
src/proxy.ts              # Proteksi rute lapis pertama
```

## Catatan

- Tabel `users` memuat nama, email, role, dan status aktif (menggantikan pasangan `users` + `profiles` pada rancangan awal).

## Catatan konten

- Semua soal original dan bukan soal ujian asli. Angka statistik di landing adalah target bank soal.
- Passing grade CPNS 2027 belum ditetapkan; nilainya akan dapat dikonfigurasi admin.

## Pengujian dan deployment

- `npm test`: pengujian otomatis (integritas bank soal, komposisi SKB 80 soal/90 menit, penilaian, urutan acak stabil).
- `npm run lint` dan `npm run build` harus lulus sebelum deploy.
- Panduan deploy ke Vercel + Neon langkah demi langkah: [`docs/DEPLOY-VERCEL.md`](docs/DEPLOY-VERCEL.md).
- Hasil dan daftar pengujian manual: [`docs/TESTING.md`](docs/TESTING.md).
- Akun demo: `npm run db:seed-demo` (kata sandi acak, dicetak sekali di terminal).

## Modul SKB Pranata Komputer Ahli

- Kategori ujian terpisah (`exam_categories`): SKD (110 soal, 100 menit) dan SKB (80 soal, 90 menit). Riwayat, statistik, dan leaderboard tidak bercampur.
- Enam kelompok kompetensi: Pemrograman, Database, Jaringan, Keamanan Informasi, Analisis Sistem dan Tata Kelola TI, serta Data dan Teknologi Digital. Seed berisi 96 soal original bergaya studi kasus/HOTS, dengan pembahasan, alasan tiap pengecoh, contoh penerapan, dan referensi.
- 8 paket: Full Test (80 soal) dan 7 latihan. Skor bawaan benar 5, salah 0, kosong 0 (maksimum 400); admin mengubahnya di `/admin/skb` tanpa memengaruhi SKD.
- Soal bukan soal ujian asli dan tidak disalin dari bank soal mana pun. Sumber acuan hanya topik dan gaya umum.
- Setelah menarik cabang ini jalankan `npm run db:setup` (migrasi 0003 + seed).

## Peningkatan soal SKD (HOTS)

Seluruh 30 soal TWK dan 27 dari 35 soal TIU (verbal, silogisme, analitis, numerik, deret angka, logika) ditulis ulang menjadi soal kasus/penalaran multilangkah; analogi, figural, dan soal TKP (yang sudah berbentuk situasi) dipertahankan. Kode soal tetap sama, sehingga paket dan riwayat hasil tidak berubah, tetapi isi pembahasan lama mengikuti soal terbaru. Semua soal original, bukan soal ujian asli. Jalankan `npm run db:seed` untuk memperbarui basis data (tanpa migrasi).

## Dashboard admin (Tahap 8)

- `/admin`: ringkasan pengguna, ujian, hasil SKD/SKB, bank soal, grafik 14 hari, dan hasil terbaru.
- `/admin/pengguna`: cari pengguna, ubah peran, aktifkan atau nonaktifkan akun (sesi login langsung dicabut). Admin tidak dapat mengubah akunnya sendiri.
- `/admin/hasil`: hasil peserta dengan filter SKD/SKB dan ekspor Excel.
- `/admin/pengaturan`: ambang batas SKD (nilai bukan ketetapan resmi BKN); pengaturan SKB ada di `/admin/skb`.
- Semua halaman dan aksi memverifikasi peran admin di server.

## Level kesulitan dan Mini Tryout (bagian 1: fondasi)

- Setiap soal punya `exam_level` (EASY, NORMAL, MASTER). Soal lama dipetakan dari tingkat lama: mudah → EASY, sedang → NORMAL, sulit → MASTER (dapat diubah di Bank Soal atau lewat kolom "Level Ujian" pada Excel).
- Paket berlevel hanya boleh berisi soal level yang sama. Full Test berlevel (`skd-full-*`, `skb-full-*`) dan Mini Tryout (`mini-*`, 10 soal, 12 menit, dipilih acak saat dimulai) dibuat otomatis oleh seed dan hanya aktif bila soal tayang mencukupi komposisi. Admin tidak dapat mengaktifkannya sebelum cukup.
- `/admin/level` menampilkan jumlah soal tayang dan draf per jenis ujian, kategori, dan level.
- Hasil Mini Tryout tidak pernah dinyatakan lulus atau tidak lulus passing grade.

## Level dan Mini Tryout: bank soal dan pemeriksaan (bagian 4)

- Semua soal original dan bukan soal ujian resmi. Level dipetakan dari kolom "Level Ujian".
- Jumlah soal tayang saat ini: SKD (TWK/TIU/TKP) EASY 10/10/18, NORMAL 22/24/22, MASTER 10/10/10. SKB per kelompok: 10 per level.
- Semua 33 Mini Tryout (11 kategori x 3 level) aktif. Full Test per level (SKD 110 soal, SKB 80 soal) tetap terkunci sampai soal tiap level mencukupi; admin melihat kekurangannya di `/admin/level`.
- `npm run verify:mini` (membutuhkan `DATABASE_URL` basis data lokal) memeriksa seluruh kombinasi Mini: 10 soal, level murni, durasi 12 menit, komposisi kategori, dan penyelesaian sesi hanya sekali. Skrip ini menghapus sesi milik akun uji `sari@contoh.id`, jadi jangan dijalankan pada basis data produksi.
