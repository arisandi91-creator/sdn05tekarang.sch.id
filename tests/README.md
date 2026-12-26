# Pengujian lokal

Dari akar repositori dengan Node.js 22, jalankan dua perintah yang juga digunakan oleh workflow Validate internal apps pada PR ke main.

```sh
node tests/syntax.mjs
node --test tests/*.test.mjs
```

Pemeriksaan sintaks mencakup berkas JS serta skrip klasik inline di direktori aplikasi. Tes memakai data tiruan dan tidak membutuhkan akun, D1, atau jaringan. Uji BMD menjalankan fungsi sinkron asli dengan pengganti DOM dan API. Jika fungsi dipindahkan, sesuaikan batas ekstraksi di sinkron.test.mjs.

Untuk build CSS lihat [panduan portal](../web/BUILD-CSS.md). Untuk uji Chromium opsional jalankan `python3 tests/beranda.py` dengan Playwright Python dan Chromium sistem. Semua permintaan halaman dicegat. Aset CDN eksternal tidak dimuat sehingga hasilnya tidak memvalidasi tampilan lengkap produksi.

## Surat dan BMD

Jalankan `python3 tests/internal.py 8698e06` dari akar dengan Chromium, Playwright Python, pdftotext dan pdftoppm. Revisi acuan harus tersedia di Git lokal. Tes memeriksa fokus serta ukuran kolom identitas Surat, lalu membandingkan raster PDF KIR dan stiker BMD untuk satu jenis barang (dua unit) serta 60 jenis barang lintas halaman pada 96 dpi menggunakan data sintetis. Tidak ada login atau panggilan produksi.

Setelah mengubah kelas Tailwind Surat, jalankan dari direktori esurat dan sertakan hasilnya dalam commit. Naikkan versi tautan CSS di index.html bila hasil berubah.

```sh
npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i tailwind.input.css -o tailwind-esurat.css --minify
```

## Ekspor KIB

Gunakan Chromium, Playwright Python, openpyxl dan JSZip 3.10.1. Dari akar repositori jalankan perintah berikut. Instalasi JSZip menggunakan jaringan npm. Tes selanjutnya memakai template lokal dan data tiruan.

```sh
alat=$(mktemp -d)
npm install --prefix "$alat" --ignore-scripts jszip@3.10.1
python3 -B tests/kib.py "$alat/node_modules/jszip/dist/jszip.min.js"
```

Tes membaca kembali berkas Excel untuk kedua semester dan setahun penuh. Nama berkas dan isi harus tetap mengikuti periode saat tombol diklik meskipun pilihan berubah setelahnya. Periksa juga pesan periode kosong dan kapasitas baris KIB B.

## Pencarian dan penerbitan Surat

Jalankan `python3 -B tests/surat.py` dengan Chromium dan Playwright Python. Pengujian mengisi data tiruan untuk pencarian agenda dan arsip, memeriksa permintaan undangan, serta meniru respons sukses, gagal dan tidak lengkap. Dokumen Google Docs dan PDF asli tidak dibuat.

## Jalankan semua pemeriksaan lokal

Gunakan Bash, Node.js 22, Tailwind CLI 3.4.17 di PATH, Chromium, Playwright Python, openpyxl, pdftotext dan pdftoppm. Pastikan revisi acuan 8698e06 tersedia. Jika JSZip sudah tersedia, berikan langsung lokasi berkasnya ke skrip. Untuk memasang alat JavaScript di direktori sementara gunakan perintah berikut dari akar repositori.

```sh
alat=$(mktemp -d)
npm install --prefix "$alat" --ignore-scripts tailwindcss@3.4.17 jszip@3.10.1
PATH="$alat/node_modules/.bin:$PATH" bash tests/semua.sh "$alat/node_modules/jszip/dist/jszip.min.js"
```

Skrip melanjutkan pemeriksaan lain bila satu langkah gagal dan keluar dengan kode 1 jika ada kegagalan. Hasil build CSS berada di direktori sementara. Integrasi Google Docs, login nyata, dan kuota Worker tidak diperiksa oleh skrip ini.

`python3 -B tests/simpan.py` menguji tanggal sekolah pada awal tahun WIB serta enam simulasi penyimpanan surat masuk dan arsip. Setiap simulasi mengirim dua event berurutan dan memeriksa jumlah permintaan, isi formulir, notifikasi dan pemuatan ulang.

Tes Node `simpan-bmd.test.mjs` menjalankan fungsi penyimpanan BMD dengan API tiruan. Skenario mencakup dua perubahan berurutan, konflik, koneksi gagal, revisi tidak bertambah dan respons tanpa revisi.

## Kalender dan pengumuman

Jalankan `python3 -B tests/kalender.py` untuk simulasi ponsel di UTC dan UTC+14. Tes memakai waktu tetap 1 Januari 2027 pukul 00.15 WIB, memutus permintaan kalender pertama dan memeriksa pemulihan manual, agenda lintas tahun, bulan kosong serta navigasi pengumuman. Pengujian Node juga memeriksa cache saat tengah malam WIB.
