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

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Lucide React · Recharts · Supabase (`@supabase/ssr`) · Vercel

## Menjalankan secara lokal

Prasyarat: **Node.js 20.9+** (disarankan 22 LTS) dan npm.

```bash
npm install
cp .env.example .env.local   # isi nilai Supabase (wajib mulai Tahap 2)
npm run dev
```

Buka http://localhost:3000.

Perintah lain:

```bash
npm run build   # build produksi
npm start       # menjalankan hasil build
npm run lint    # pemeriksaan kode
```

> Landing page tetap berjalan walau `.env.local` belum diisi, tetapi login/daftar butuh Supabase.

## Menyiapkan Supabase (wajib mulai Tahap 2)

### Opsi A: Supabase cloud
1. Buat project di https://supabase.com/dashboard.
2. Buka **SQL Editor**, jalankan isi file di `supabase/migrations/` secara berurutan (nama file diawali tanggal).
3. **Authentication → URL Configuration**:
   - *Site URL*: `http://localhost:3000` (ganti dengan domain Vercel saat produksi).
   - *Redirect URLs*: tambahkan `http://localhost:3000/**` dan `https://<domain-kamu>/**`.
4. **Authentication → Email Templates** (agar tautan email bisa dibuka di perangkat mana pun):
   - *Confirm signup*: salin isi `supabase/templates/confirmation.html`.
   - *Reset password*: salin isi `supabase/templates/recovery.html`.
5. **Project Settings → API**: salin *Project URL* dan *anon public key* ke `.env.local`.

### Opsi B: Supabase lokal (butuh Docker)
```bash
npx supabase start          # menjalankan Postgres, Auth, dan Mailpit lokal + menerapkan migration
npx supabase status         # tampilkan URL & ANON_KEY untuk .env.local
```
Email (konfirmasi & reset password) bisa dilihat di Mailpit: http://127.0.0.1:54324.

## Autentikasi (Tahap 2)

| Rute | Fungsi |
|---|---|
| `/daftar` | Registrasi (nama lengkap, email, password, konfirmasi) |
| `/login` | Masuk; mendukung `?next=` untuk kembali ke halaman tujuan |
| `/lupa-password` | Kirim tautan reset password |
| `/reset-password` | Atur password baru (dari tautan email) |
| `/auth/confirm` | Verifikasi tautan email (token_hash) |
| `/auth/callback` | Tukar kode PKCE menjadi sesi |
| `/dashboard` | Dashboard peserta (wajib login) |

Keamanan:
- Password di-hash oleh Supabase Auth; aplikasi tidak pernah menyimpan password.
- Validasi input di browser **dan** di server (Server Action) dengan skema Zod yang sama.
- `src/proxy.ts` me-refresh sesi dan mengalihkan tamu dari rute terproteksi (`/dashboard`, `/ujian`, `/hasil`, `/profil`, `/admin`); setiap halaman terproteksi juga memverifikasi user di server.
- Tabel `profiles` memakai RLS: peserta hanya bisa membaca/mengubah profilnya sendiri, dan hanya kolom nama/avatar. Role selalu `peserta` saat mendaftar; kolom `role` dan `is_active` tidak bisa diubah dari frontend.
- Akun yang dinonaktifkan (`is_active = false`) tidak bisa masuk.
- Parameter `next` dicek agar tidak bisa dipakai untuk open redirect.

### Menjadikan akun sebagai admin
Jalankan di SQL Editor (ganti email):
```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'admin@contoh.id');
```

## Struktur folder

```
src/
├── app/                  # Rute (App Router)
│   ├── (auth)/           # Daftar, masuk, lupa & reset password + Server Actions
│   ├── (peserta)/        # Area peserta (wajib login): dashboard
│   ├── auth/             # Route handler verifikasi tautan email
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
│   ├── supabase/         # Supabase client (browser, server, proxy)
│   ├── auth/             # Helper sesi (getCurrentUser, requireUser)
│   ├── data/             # Akses data (dashboard)
│   ├── validation/       # Skema Zod
│   └── utils.ts
└── types/                # Tipe TypeScript bersama
supabase/migrations/      # SQL migration
supabase/templates/       # Template email Supabase
src/proxy.ts              # Refresh sesi & proteksi rute
```

## Catatan

- Kolom `users` pada rancangan database memakai tabel `auth.users` bawaan Supabase; data tambahan ada di `public.profiles`.
- Dashboard membaca tabel `exam_results` yang dibuat di Tahap 3/6. Sebelum itu dashboard menampilkan keadaan kosong.

## Catatan konten

- Angka statistik di landing masih mengikuti target bank soal awal; akan diambil dari database setelah Tahap 3.
- Testimoni masih ilustrasi dan diberi label. Ganti dengan testimoni pengguna asli (dengan izin) sebelum rilis.
- Passing grade CPNS 2027 belum ditetapkan; nilainya akan dapat dikonfigurasi admin.

## Deployment (ringkas)

Push ke GitHub → Import di Vercel → isi Environment Variables sesuai `.env.example` → Deploy.
Panduan lengkap menyusul di Tahap 9.
