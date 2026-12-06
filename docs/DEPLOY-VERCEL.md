# Panduan deploy SiapSKD ke Vercel + Neon

Perkiraan waktu: 20 menit. Tidak ada SQL yang perlu ditempel; migrasi dan seed berjalan lewat satu perintah.

## 0. Sebelum mulai
- Kode sudah ada di GitHub (`fahrezaalab/simulasi-skd-cpns`) dan semua PR sudah di-merge ke `main`.
  PR dibuat bertumpuk (PR 1 sampai terakhir). Merge berurutan dari PR 1; setelah tiap merge, GitHub otomatis mengarahkan PR berikutnya ke `main`.
- `npm run lint`, `npm run build`, dan `npm test` lulus di komputermu.
- Database Neon sudah ada (region Singapore). Jangan bagikan connection string ke siapa pun, termasuk di chat.

## 1. Siapkan database produksi
Disarankan memakai **project/branch Neon terpisah** untuk produksi agar data uji tidak tercampur.
1. Di Neon: **Connect**, salin connection string (`postgresql://...sslmode=require`).
2. Di komputermu, isi `DATABASE_URL` pada `.env.local` dengan string produksi (sementara).
3. Jalankan `npm run db:setup`. Perintah ini membuat tabel dan mengisi soal SKD, soal SKB, paket, dan pengaturan awal. Aman diulang.

## 2. Buat project di Vercel
1. https://vercel.com/new, pilih repositori `simulasi-skd-cpns`, Framework: **Next.js** (terdeteksi otomatis).
2. Isi **Environment Variables** (Production dan Preview):

| Nama | Isi |
|---|---|
| `DATABASE_URL` | connection string Neon produksi |
| `BETTER_AUTH_SECRET` | string acak baru minimal 32 karakter: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BETTER_AUTH_URL` | domain aplikasi, mis. `https://siapskd.vercel.app` |
| `NEXT_PUBLIC_SITE_URL` | sama dengan `BETTER_AUTH_URL` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | opsional, untuk email lupa password. Tanpa SMTP, tautan reset hanya tercetak di log. |

3. Klik **Deploy**. Bila domain baru diketahui setelah deploy pertama, perbarui `BETTER_AUTH_URL` dan `NEXT_PUBLIC_SITE_URL`, lalu **Redeploy**.

## 3. Buat admin pertama
1. Buka `https://domainmu/daftar` dan daftar dengan emailmu.
2. Di komputer (dengan `DATABASE_URL` produksi): `npm run db:make-admin -- emailmu@contoh.id`.
3. Keluar lalu masuk lagi. Menu **Area Admin** muncul.

## 4. Akun demo (opsional)
`npm run db:seed-demo` membuat `peserta.demo@siapskd.test` dan `admin.demo@siapskd.test` dengan kata sandi acak yang dicetak sekali. Nonaktifkan atau hapus akun ini di `/admin/pengguna` sebelum dibuka untuk umum.

## 5. Cek setelah deploy
- Landing, daftar, masuk, dan lupa password berfungsi.
- `/paket` menampilkan paket SKD dan tab SKB (8 paket).
- Mulai satu ujian, jawab beberapa soal, muat ulang (timer lanjut), lalu selesaikan; hasil dan pembahasan muncul.
- `/admin` hanya dapat dibuka akun admin.
- Atur ambang batas SKD di `/admin/pengaturan` sesuai pengumuman resmi (nilai bawaan hanya contoh).

## 6. Pembaruan berikutnya
Push ke `main` memicu deploy otomatis. Jika ada migrasi baru, jalankan `npm run db:setup` ke database produksi **sebelum** atau segera setelah deploy.

## Keamanan
- Rahasia hanya di Environment Variables Vercel dan `.env.local` (tidak pernah di-commit).
- Kunci jawaban tidak dikirim ke browser selama ujian; waktu ujian dihitung server.
- Semua halaman dan aksi admin memverifikasi peran di server.
- Ganti `BETTER_AUTH_SECRET` bila pernah bocor (semua sesi login akan keluar).

## Catatan konten
Soal bersifat original untuk latihan, **bukan soal ujian asli**. Platform tidak berafiliasi dengan BKN. Ambang batas diatur admin dan bukan ketetapan resmi.
