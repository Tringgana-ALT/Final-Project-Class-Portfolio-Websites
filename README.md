# Portofolio Kelas X RPL

Website kelas berbasis Vite untuk berbagi cerita, informasi pengurus, jadwal pelajaran, dokumentasi kelas, dan papan komentar realtime. Tampilan memakai token visual dan komponen CSS buatan proyek, dengan tema kertas-terminal dan aksen hijau.

## Menjalankan secara lokal

1. Pastikan Node.js dan npm tersedia.
2. Jalankan `npm install`.
3. Jalankan `npm run dev`, lalu buka URL lokal yang dicetak Vite.
4. Jalankan `npm run validate:content` untuk memvalidasi data pengurus, roster, jadwal, dan dokumentasi.
5. Untuk membuat hasil produksi, jalankan `npm run build`. Berkas hasilnya ada di `dist/`.

## Sumber data dan UI

- `index.html` berisi kerangka halaman, navigasi, hero, bagian Tentang Kami, dan dialog detail.
- `src/styles.css` memuat token warna, tipografi, jarak, radius, state interaksi, dan layout responsif.
- `src/renderLanding.js` merender profil kelas, pengurus, roster, jadwal, dan keadaan kosong dokumentasi.
- `src/data/classProfile.js` berisi data kelas yang dibagikan: wali kelas, lima pengurus beserta gelar panel dan keterangannya, 19 anggota lain, serta jadwal Senin–Sabtu.
- `src/interactions.js` mengatur tema, navigasi bagian, animasi, detail pengurus dan jadwal, serta dialog roster.
- `src/comments.js`, `src/firebase.js`, dan `src/status.js` mengelola guestbook dan listener Firebase Realtime Database.
- `scripts/validate-content.mjs` memeriksa konsistensi data dan aset dokumentasi.

Belum ada foto kelas, foto pengurus, tautan sosial, atau foto proyek yang tersedia di data sumber. Karena itu bagian dokumentasi menampilkan keadaan kosong, bukan ilustrasi yang seolah-olah dokumentasi asli. Tambahkan foto terverifikasi ke `public/images/gallery/` sebelum mendaftarkannya di `galleryItems`.

Jam jadwal ditampilkan persis seperti yang diberikan. Jangan mengubah format jam tanpa konfirmasi, termasuk `01:15–02:45`.

## Firebase Realtime Database

Firebase hanya dipakai untuk komentar. Konfigurasi aplikasi web disimpan lokal di `.env.local` dan tidak masuk Git; `.env.example` menunjukkan nama variabel yang diperlukan. Nilai Firebase Web config dipakai di browser, sedangkan keamanan data ditentukan oleh Firebase Database Rules.

Database tertutup secara default. Hanya `/comments` yang boleh dibaca publik dan menerima komentar baru yang memenuhi validasi. Aturan memvalidasi kategori dan panjang teks, serta mencegah klien mengubah atau menghapus komentar yang sudah ada. Jika Firebase Console masih menampilkan `.read: false` dan `.write: false` di root, salin [`database.rules.json`](./database.rules.json) ke **Realtime Database → Rules**, lalu publish.

Komentar anonim publik tetap berisiko menerima spam; hapus konten yang tidak pantas dari Firebase Console dan pertimbangkan App Check sebelum situs dipublikasikan.
