# Rekap Kas & Bank

Aplikasi checklist input kas & bank per bulan + tugas lain, untuk beberapa pengguna.
Staf mengisi catatannya sendiri; atasan melihat semua staf (baca saja).

## 1. Siapkan Supabase (sekali saja)
1. supabase.com > New project (pilih region terdekat, mis. Singapore).
2. **SQL Editor** > New query > tempel isi `schema.sql` > **Run**.
3. **Authentication > Sign In / Providers > Email**:
   - matikan **Confirm email**
   - matikan **Allow new users to sign up** (agar hanya admin yang bisa membuat akun)
4. **Project Settings > API**: salin **Project URL** dan **anon public key**.

## 2. Buat akun pengguna
Login memakai *username + password*. Di balik layar username dijadikan email internal
`username@kas.local` (domain bisa diubah di `src/config.js`).

**Authentication > Users > Add user > Create new user**
- Email: `budi@kas.local`  (username = `budi`)
- Password: pilih password
- Centang **Auto Confirm User**

Lalu di **SQL Editor** (nama tampilan & peran):
```sql
update profiles set display_name = 'Budi' where username = 'budi';
-- akun atasan (lihat semua, baca saja):
update profiles set role = 'atasan', display_name = 'Pak Hendra' where username = 'hendra';
```
Lupa password? Admin mengubahnya di Authentication > Users (reset lewat email tidak tersedia).

## 3. Jalankan
```bash
cp .env.example .env     # isi URL dan anon key dari langkah 1
npm install
npm run dev              # uji lokal
npm run build            # hasil di folder dist/
```
Deploy: unggah repo ke Vercel / Netlify / Cloudflare Pages, isi dua variabel
`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di pengaturan environment, build command `npm run build`, output `dist`.
(anon key memang publik; data dilindungi aturan RLS di `schema.sql`.)

## Catatan paket gratis Supabase
- Database 500 MB: untuk catatan teks seperti ini cukup puluhan tahun.
- Project gratis dijeda setelah 1 minggu tanpa aktivitas. Data tetap aman; aktifkan lagi dari dasbor.
- Tidak ada cadangan otomatis: unduh CSV (Pengaturan > Laporan & unduh) tiap bulan.

## Struktur
- `src/app.js`    antarmuka & logika aplikasi (sama dengan prototipe)
- `src/adapter.js` jembatan ke tabel Supabase
- `src/shim.js`   login, pilih staf (atasan), ringkasan tim, sinkron realtime
- `schema.sql`    tabel + aturan keamanan

## Jika gagal masuk
Layar login menampilkan penyebabnya:
- **"Username atau password salah. Email yang dicoba: ..."**: di Authentication > Users, email akun harus sama persis
  dengan email yang dicoba itu. Kalau akun dibuat dengan email lain (mis. budi@gmail.com), ketik email lengkap itu di kolom username.
- **"Akun belum dikonfirmasi"**: klik Confirm user pada akun tersebut (atau buat ulang dengan Auto Confirm dicentang).
- **"Kunci Supabase ... tidak valid"**: periksa `VITE_SUPABASE_ANON_KEY` di `.env` (atau di environment hosting), lalu build ulang.

## Pasang sebagai aplikasi (PWA)
Setelah di-deploy (HTTPS), buka dari HP atau PC:
- Android/Chrome/Edge: menu titik tiga > **Instal aplikasi** (atau Pengaturan di dalam aplikasi > **Pasang aplikasi**).
- iPhone/iPad (Safari): **Bagikan > Tambah ke Layar Utama**.

Ikon ada di `public/icons/` (dari logo clipboard). Service worker (`public/sw.js`) menyimpan cangkang aplikasi agar tetap terbuka
saat sinyal buruk; data tetap diambil langsung dari Supabase, jadi **mengisi catatan membutuhkan koneksi internet**.
Setiap kali Anda mengubah tampilan dan deploy ulang, naikkan angka `V` di `public/sw.js` (mis. `kasbank-v2`) agar cache lama diganti.

## Sesi login 24 jam
- Setiap pengguna wajib **login ulang setiap 24 jam** sejak masuk (diperiksa saat aplikasi dibuka dan tiap menit). Setelah berakhir,
  aplikasi keluar sendiri dan menampilkan pesan di layar login. Lamanya diatur di `src/config.js` (`SESSION_HOURS`).
- Pemeriksaan di atas berjalan di browser. Untuk penegakan di **server** (tidak bisa dilewati), jalankan `session_limit.sql` (opsional, uji dulu).
- Tombol **Keluar** hanya mengeluarkan perangkat itu; perangkat lain tetap masuk.

## Laporan Excel
Pengaturan > **Laporan & unduh**: pilih Kas & Bank atau Tugas Lain, lalu periode, rekening/kategori tertentu, dan status.
File .xlsx siap cetak (A4 landscape, judul tabel berulang, nomor halaman, warna status). Kas & Bank setahun berisi lembar
**Matriks** (rekening x bulan) dan **Detail**; Tugas Lain berisi lembar **Belum selesai** dan **Selesai**.
Library Excel (`exceljs`) hanya dimuat saat tombol unduh ditekan.

## Ganti sandi
Pengguna dapat mengganti sandinya sendiri di **Pengaturan > Ganti sandi** (sandi lama diverifikasi dulu, baru minimal 8 karakter).
Setelah berhasil, perangkat lain otomatis diminta login ulang. Panjang minimal bawaan Supabase dapat diubah di
Authentication > Sign In / Providers > Email. Jika ada yang lupa sandi lama, admin mengaturnya di Authentication > Users.
