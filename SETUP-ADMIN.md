# Website PRNU Kepuhkiriman

Website publik: https://prnukepuhkiriman-eng.github.io/PRNU-KEPUHKIRIMAN/
Panel admin: https://prnukepuhkiriman-eng.github.io/PRNU-KEPUHKIRIMAN/admin.html

## Yang sudah disiapkan
- Panel login admin.
- Edit slogan, deskripsi beranda, profil, tiga program, alamat, WhatsApp, dan email.
- Ganti foto utama.
- Unggah dan hapus foto galeri.
- Unggah dan hapus video MP4, WebM, dan MOV.
- Konten tersimpan di Supabase dan tampil di website publik.

## Satu kali konfigurasi yang masih membutuhkan pemilik proyek
1. Di Supabase, buka Project Settings → API Keys. Salin Project URL dan Publishable key (atau anon key lama).
2. Di GitHub, buka `assets/supabase-config.js`, klik Edit, ganti nilai placeholder dengan nilai proyek sendiri:
   ```js
   window.PRNU_SUPABASE_URL = "https://PROJECT-ANDA.supabase.co";
   window.PRNU_SUPABASE_ANON_KEY = "sb_publishable_KEY-ANDA";
   ```
3. Commit perubahan. Jangan gunakan service_role/secret key dan jangan kirim password kepada siapa pun.
4. Di Supabase Authentication → URL Configuration, Site URL isi alamat website publik; Redirect URLs tambahkan alamat website publik dan `http://localhost:3000/**` jika menguji lokal.
5. Di Authentication → Providers → Email aktifkan Email/Password. Matikan pendaftaran publik. Di Authentication → Users, buat akun admin.
6. Jika database dan bucket sudah dibuat sebelumnya, jalankan ulang `supabase/schema.sql` setelah pembaruan ini agar batas dan tipe file video diizinkan. Kebijakan tabel dan Storage dibuat ulang secara aman.
7. Setelah GitHub Pages selesai deploy, buka panel admin, login, lalu edit konten dan unggah media.

## Catatan
- Foto maksimal 5 MB; video maksimal 50 MB. Untuk video besar atau trafik tinggi, gunakan tautan YouTube agar lebih hemat penyimpanan.
- File SQL memberi hak tulis kepada semua akun yang terautentikasi. Karena itu pendaftaran publik wajib dimatikan dan akun hanya dibuat untuk admin yang berwenang.
- Publishable/anon key memang dipakai di browser. Jangan pernah menaruh service_role key atau password admin di file website.
- Jika panel tidak bisa login, periksa konfigurasi Supabase, akun admin, dan pesan status yang tampil di panel.

## File utama
- `index.html`: halaman publik.
- `admin.html`: panel admin.
- `assets/admin.js`: fungsi pengelolaan.
- `assets/site.js`: pemuat konten publik.
- `assets/supabase-config.js`: konfigurasi koneksi.
- `supabase/schema.sql`: database, RLS, dan bucket media.