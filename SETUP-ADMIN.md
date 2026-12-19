# Website PRNU Kepuhkiriman

Website publik: https://prnukepuhkiriman-eng.github.io/PRNU-KEPUHKIRIMAN/

## Menyiapkan panel admin (sekali saja)

Website menggunakan GitHub Pages untuk tampilan publik dan Supabase untuk login, penyimpanan konten, serta foto. GitHub Pages sendiri tidak menyediakan database/login.

1. Buat proyek di https://supabase.com/ (paket gratis cukup untuk mulai).
2. Buka menu **SQL Editor**, buat query baru, lalu salin seluruh isi file `supabase/schema.sql` dan jalankan.
3. Buka **Authentication → Providers → Email**. Aktifkan Email/Password dan **matikan Allow new users to sign up / pendaftaran publik**. Ini penting: jangan biarkan pengunjung membuat akun sendiri.
4. Buka **Authentication → Users → Add user**, buat akun email dan password admin untuk pengurus. Buat akun hanya untuk orang yang memang diberi wewenang.
5. Buka **Project Settings → API**. Salin Project URL dan publishable key (atau anon/public key lama).
6. Edit file `assets/supabase-config.js` di GitHub. Ganti `ISI_SUPABASE_PROJECT_URL` dan `ISI_SUPABASE_PUBLISHABLE_OR_ANON_KEY` dengan nilai proyek Anda. Publishable/anon key memang digunakan di browser; jangan pernah menaruh service_role key atau password admin di file ini.
7. Setelah GitHub Pages selesai memperbarui situs, buka `https://prnukepuhkiriman-eng.github.io/PRNU-KEPUHKIRIMAN/admin.html` dan masuk menggunakan akun admin yang dibuat pada langkah 4.

## Mengelola website

- Pengunjung membuka halaman utama seperti biasa.
- Admin masuk melalui alamat `/admin.html`.
- Admin dapat mengubah slogan, deskripsi, profil, program, alamat, WhatsApp, email, serta mengunggah/menghapus foto galeri.
- Perubahan konten tersimpan ke Supabase dan akan dibaca oleh website publik. Tidak perlu mengunduh atau mengunggah ulang HTML untuk setiap perubahan.

## Catatan keamanan dan operasional

- Nonaktifkan pendaftaran publik di Supabase. Kebijakan database memberi akses tulis kepada pengguna yang sudah terautentikasi; karena itu akun pengguna harus dibuat dan dikelola secara manual oleh pemilik proyek.
- Jangan bagikan password admin. Aktifkan MFA di Supabase bila tersedia untuk akun pengurus.
- Jangan pernah menggunakan `service_role` key di website. Hanya gunakan publishable/anon key.
- Batas ukuran foto adalah 5 MB; format yang diizinkan JPG, PNG, dan WebP.
- File SQL menerapkan Row Level Security untuk membaca konten publik dan menulis bagi pengguna terautentikasi.
- Pastikan kebijakan backup dan akses akun Supabase dikelola oleh pengurus yang bertanggung jawab.

## File penting

- `index.html`: halaman publik.
- `admin.html`: halaman login dan pengelolaan.
- `assets/admin.js`: fungsi panel admin.
- `assets/site.js`: pemuat konten publik.
- `assets/supabase-config.js`: konfigurasi URL dan publishable key.
- `supabase/schema.sql`: tabel, kebijakan akses, dan bucket foto.
