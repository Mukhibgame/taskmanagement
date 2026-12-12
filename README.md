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
