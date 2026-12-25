# Build CSS portal

Tailwind 3.4.17 (versi tetap). Jalankan dari folder `web` dengan Node.js/npm:

```sh
npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i tailwind.input.css -o tailwind-portal.css --minify
```

Konfigurasi memindai HTML dan JavaScript termasuk layout dan markup dinamis. Periksa kelas yang dirakit secara dinamis, konfigurasi inline Tailwind, serta kelas yang membutuhkan safelist sebelum migrasi. Uji semua halaman pada desktop dan mobile, termasuk menu, modal, kalender, dan status loading/error. Setelah hasil diverifikasi, ganti script CDN dengan stylesheet lokal berversi. Beranda tetap memakai CSS lokal yang sudah ada sampai perbandingan visual selesai. Jangan mengubah konfigurasi Cloudflare atau menghapus CDN sebelum pengujian. Jangan memasukkan data atau kredensial admin ke build.
