# Portofolio Kelas 10 RPL

Website kelas berbasis Vite untuk Kelas 10 Rekayasa Perangkat Lunak (RPL), dengan identitas visual buatan sendiri, papan kelas realtime, serta area untuk data pengurus dan jadwal resmi.

## Menjalankan secara lokal

1. Pastikan Node.js dan npm tersedia.
2. Jalankan `npm install`.
3. Jalankan `npm run dev`, lalu buka URL lokal yang dicetak Vite.
4. Jalankan `npm run validate:content` untuk memvalidasi struktur data kelas dan keberadaan seluruh aset gambar lokal di `public/images/`.
5. Untuk membuat hasil produksi, jalankan `npm run build`. Berkas hasilnya ada di `dist/`.

## Struktur sumber

- `index.html` berisi kerangka halaman dan navigasi utama.
- `src/styles.css` berisi tema terang/gelap bernuansa kertas dan terminal, layout responsif, serta aksesibilitas gerakan (`prefers-reduced-motion`).
- `src/main.js` menjadi entry point aplikasi yang memanggil `renderLandingContent()`, `initializeInteractions()`, dan `initializeComments(...)`.
- `src/renderLanding.js` merender profil, struktur kelas, jadwal, dan tautan sosial dari `src/data/classProfile.js` menggunakan DOM API aman tanpa `innerHTML`.
- `src/interactions.js` mengatur tema gelap/terang, navigasi, animasi, dan dialog detail.
- `src/data/classProfile.js` menyimpan data terpusat profil kelas (`classMeta`), struktur pengurus (`leadership`), item galeri (`galleryItems`), dan jadwal (`scheduleDays`).
- `scripts/validate-content.mjs` skrip validasi konten ESM yang dijalankan lewat `npm run validate:content`.
- `public/images/gallery/` berisi ilustrasi lokal; belum ada foto kegiatan kelas yang dikonfirmasi.
- `src/comments.js`, `src/firebase.js`, dan `src/status.js` mengelola guestbook dan listener komentar realtime.

## Fondasi UI

Situs ini memakai fondasi visual kecil yang dikelola langsung di CSS, bukan library komponen eksternal atau design system organisasi penuh:

- Token warna, tipografi, jarak, radius, bayangan, dan gerak ada di `:root` dalam [`src/styles.css`](./src/styles.css), dengan nilai warna permukaan dan fokus yang disesuaikan di `.dark`.
- Gunakan pola `.rpl-button`, `.rpl-field`, `.rpl-tag`, dan `.empty-state` untuk kontrol dan keadaan kosong agar tampilannya konsisten.
- Kontrol menyediakan state hover/fokus keyboard, disabled, dan validasi native; animasi tetap menghormati `prefers-reduced-motion`.
- Sebelum menambah pola baru, periksa token dan kelas yang ada. Dokumentasi dan governance formal belum diperlukan untuk satu halaman ini.

## Mengisi Data Kelas (`src/data/classProfile.js`)

Data pengurus, jadwal, galeri, dan tautan sosial sengaja kosong sampai ada informasi resmi. Halaman menampilkan keterangan yang jelas alih-alih nama, foto, atau jadwal rekaan. Isi data setelah dikonfirmasi kelas di [`src/data/classProfile.js`](./src/data/classProfile.js):

1. **`classMeta`**: perbarui copy kelas dan `academicYear` sesuai informasi terbaru.
2. **`leadership`**: tambahkan nama dan detail pengurus yang telah disetujui.
3. **`galleryItems`**: gunakan dokumentasi kelas asli; jangan menganggap ilustrasi sebagai foto kegiatan.
4. **`scheduleDays`**: masukkan jadwal hari aktif sesuai kebutuhan kelas. Validator saat ini mengharuskan data Senin hingga Sabtu.
5. Jalankan `npm run validate:content` untuk memvalidasi field serta gambar lokal.

## Firebase Realtime Database

Firebase hanya dipakai untuk komentar. Data kelas dan gambar dikelola langsung di repositori melalui `src/data/` dan `public/images/`.

Konfigurasi aplikasi web disimpan lokal di `.env.local` dan tidak masuk Git. `.env.example` menunjukkan nama variabel yang diperlukan. Nilai Firebase Web config dipakai di browser; keamanan data ditentukan oleh Firebase Database Rules, bukan oleh penyembunyian config.

Database tertutup secara default. Hanya `/comments` yang boleh dibaca publik dan menerima komentar baru yang memenuhi validasi. Field tambahan ditolak; klien tidak dapat mengubah atau menghapus komentar yang sudah ada. Jika Firebase Console saat ini menampilkan `.read: false` dan `.write: false` di root, ganti dengan aturan berikut agar hanya fitur komentar yang aktif:

1. Buka Firebase Console → **Realtime Database** → **Rules**.
2. Salin isi [`database.rules.json`](./database.rules.json) ke editor Rules.
3. Tekan **Publish**.

Komentar langsung terlihat untuk semua pengunjung. Aturan memvalidasi kategori dan panjang teks, tetapi komentar anonim publik tetap berisiko menerima spam; hapus konten yang tidak pantas dari Firebase Console dan pertimbangkan App Check sebelum situs dipublikasikan.
