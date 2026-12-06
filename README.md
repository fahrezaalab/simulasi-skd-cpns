# SiapSKD — Simulasi SKD CPNS 2027

Platform belajar dan simulasi Seleksi Kompetensi Dasar (SKD) CPNS berbasis CAT.
Platform latihan independen, **tidak berafiliasi dengan BKN** atau instansi pemerintah mana pun.

## Status pengerjaan

| Tahap | Cakupan | Status |
|---|---|---|
| 1 | Setup project & landing page | ✅ Selesai |
| 2 | Registrasi, login, dashboard peserta | ✅ Selesai |
| 3 | Database & bank soal | ⏳ |
| 4 | Paket simulasi | ⏳ |
| 5 | Halaman ujian CAT | ⏳ |
| 6 | Penilaian & hasil ujian | ⏳ |
| 7 | Pembahasan & leaderboard | ⏳ |
| 8 | Dashboard administrator | ⏳ |
| 9 | Testing & deployment | ⏳ |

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
npm run db:migrate             # membuat semua tabel dengan satu perintah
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
npm run db:studio       # lihat isi database di browser
npm run db:make-admin -- email@contoh.id   # jadikan akun sebagai admin
```

> `.env.local` berisi password database dan tidak pernah di-commit. Jangan membagikannya.

### Email lupa password
- **Lokal:** biarkan `SMTP_HOST` kosong. Tautan reset dicetak di terminal tempat `npm run dev` berjalan.
- **Produksi:** isi `SMTP_*` dan `EMAIL_FROM` di `.env.example` (mis. Gmail App Password, Brevo, atau Resend SMTP).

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
│   ├── materi            # Placeholder → Tahap 3
│   ├── paket             # Placeholder → Tahap 4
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
- Dashboard membaca tabel `exam_results` yang dibuat di Tahap 3/6. Sebelum itu dashboard menampilkan keadaan kosong.

## Catatan konten

- Angka statistik di landing masih mengikuti target bank soal awal; akan diambil dari database setelah Tahap 3.
- Testimoni masih ilustrasi dan diberi label. Ganti dengan testimoni pengguna asli (dengan izin) sebelum rilis.
- Passing grade CPNS 2027 belum ditetapkan; nilainya akan dapat dikonfigurasi admin.

## Deployment (ringkas)

Push ke GitHub → Import di Vercel → isi Environment Variables sesuai `.env.example` (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` = domain Vercel, `SMTP_*`) → Deploy. Jalankan `npm run db:migrate` sekali dari komputermu dengan `DATABASE_URL` produksi.
Panduan lengkap menyusul di Tahap 9.
