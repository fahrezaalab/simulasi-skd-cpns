# Pengujian

## Otomatis (`npm test`)
13 pengujian: jumlah dan struktur soal SKD (30 TWK, 35 TIU, 45 TKP), bobot TKP 1-5, kode soal unik, struktur soal SKB (5 opsi, 1 kunci, alasan pengecoh, contoh penerapan, referensi), SKB Full Test tepat 80 soal dan 90 menit dengan komposisi 16/14/14/14/12/10, 8 paket SKB, sebaran kunci jawaban, evaluasi passing grade, urutan acak stabil, dan rumus skor SKB.

## Uji peramban end-to-end (dijalankan pada setiap tahap, basis data lokal)
| Area | Hasil yang diperiksa |
|---|---|
| Akun | daftar, masuk, keluar, lupa/reset password, akun nonaktif tidak bisa masuk dan sesinya dicabut |
| Hak akses | peserta dialihkan dari semua rute `/admin` dan ekspor; peserta tidak dapat membuka sesi ujian milik orang lain |
| Ujian CAT | jumlah soal dan durasi sesuai paket, timer bertahan setelah muat ulang (waktu dari server), simpan otomatis, navigasi nomor, tandai ragu-ragu, konfirmasi selesai, selesai otomatis saat waktu habis, selesai dua kali tidak menggandakan hasil |
| Keamanan ujian | respons ke browser tidak memuat kunci, bobot, alasan, atau pembahasan; pembahasan hanya terbuka setelah ujian selesai |
| Penilaian | SKD: TWK/TIU benar 5, TKP bobot 1-5, status terhadap ambang admin; SKB: benar 5, salah 0, kosong 0 (20 benar, 10 salah, 50 kosong menghasilkan 100 dari 400) |
| Pemisahan data | riwayat, statistik, dan leaderboard SKD dan SKB tidak bercampur |
| Admin | statistik, kelola pengguna, hasil dengan filter, ekspor Excel, ambang batas SKD, bobot SKB |

## Daftar periksa manual sebelum rilis
1. Jalankan `npm run lint`, `npm run build`, `npm test`.
2. Kerjakan satu simulasi SKD dan satu SKB di ponsel dan komputer.
3. Cetak atau simpan PDF halaman hasil.
4. Uji akun admin dan peserta pada peramban berbeda.
