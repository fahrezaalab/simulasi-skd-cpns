# SiapSKD — Simulasi SKD CPNS 2027

Platform belajar dan simulasi Seleksi Kompetensi Dasar (SKD) CPNS berbasis CAT.
Platform latihan independen, **tidak berafiliasi dengan BKN** atau instansi pemerintah mana pun.

## Status pengerjaan

| Tahap | Cakupan | Status |
|---|---|---|
| 1 | Setup project & landing page | ✅ Selesai |
| 2 | Registrasi, login, dashboard peserta | ⏳ |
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

> Pada Tahap 1, landing page tetap berjalan walau `.env.local` belum diisi.

## Struktur folder

```
src/
├── app/                  # Rute (App Router)
│   ├── (auth)/login      # Placeholder → Tahap 2
│   ├── (auth)/daftar     # Placeholder → Tahap 2
│   ├── materi            # Placeholder → Tahap 3
│   ├── paket             # Placeholder → Tahap 4
│   ├── layout.tsx        # Font, metadata
│   ├── page.tsx          # Landing page
│   └── globals.css       # Tema warna (navy, biru, emas)
├── components/
│   ├── ui/               # Komponen dasar reusable (Button, Container, Logo, ...)
│   ├── layout/           # Navbar, Footer, ComingSoon
│   └── landing/          # Section landing page
├── config/site.ts        # Identitas platform & konfigurasi ujian awal
├── data/landing.ts       # Konten statis landing (kategori, fitur, FAQ, ...)
├── lib/
│   ├── supabase/         # Supabase client (browser & server)
│   └── utils.ts
└── types/                # Tipe TypeScript bersama
supabase/migrations/      # SQL migration (mulai Tahap 3)
```

## Catatan konten

- Angka statistik di landing masih mengikuti target bank soal awal; akan diambil dari database setelah Tahap 3.
- Testimoni masih ilustrasi dan diberi label. Ganti dengan testimoni pengguna asli (dengan izin) sebelum rilis.
- Passing grade CPNS 2027 belum ditetapkan; nilainya akan dapat dikonfigurasi admin.

## Deployment (ringkas)

Push ke GitHub → Import di Vercel → isi Environment Variables sesuai `.env.example` → Deploy.
Panduan lengkap menyusul di Tahap 9.
