# Pengujian lokal

Dari akar repositori dengan Node.js 22, jalankan dua perintah yang juga digunakan oleh workflow Validate internal apps pada PR ke main.

```sh
node tests/syntax.mjs
node --test tests/*.test.mjs
```

Pemeriksaan sintaks mencakup berkas JS serta skrip klasik inline di direktori aplikasi. Tes memakai data tiruan dan tidak membutuhkan akun, D1, atau jaringan. Uji BMD menjalankan fungsi sinkron asli dengan pengganti DOM dan API. Jika fungsi dipindahkan, sesuaikan batas ekstraksi di sinkron.test.mjs.

Untuk build CSS lihat [panduan portal](../web/BUILD-CSS.md). Untuk uji Chromium opsional jalankan `python3 tests/beranda.py` dengan Playwright Python dan Chromium sistem. Semua permintaan halaman dicegat. Aset CDN eksternal tidak dimuat sehingga hasilnya tidak memvalidasi tampilan lengkap produksi.
