# Panduan operator SDN 05 Tekarang

## Akun dan akses

Di Belutmetik, buka Akun. Pilih pegawai yang sesuai dan berikan akses hanya ke aplikasi yang diperlukan. Cocokkan identitas pegawai sebelum menyimpan. Pegawai masuk dengan akun pribadi dan menyelesaikan verifikasi. Jika lupa sandi, hubungi admin sekolah. Jangan mengirim sandi melalui tiket atau tangkapan layar.

Pemilih aplikasi muncul untuk pegawai dengan beberapa hak akses. Sebelum pindah, tunggu penyimpanan selesai. Konfirmasi akun di aplikasi tujuan dan masukkan sandi kembali. Bila kode pindah kedaluwarsa, gunakan pilihan akun lain dan masuk seperti biasa.

Jika admin Belutmetik lupa sandi, pemilik Cloudflare mengikuti [prosedur pemulihan admin](DESIGN.md#pemulihan-admin-belutmetik). Proses ini mencabut sesi admin lama. Siapkan sandi baru terlebih dahulu, selesaikan penggantian dalam 15 menit dan masuk ulang. Jangan mengaktifkan pemulihan untuk sekadar menguji.

## Surat dan arsip

- Periksa tanggal WIB, nomor, tujuan dan lampiran sebelum mengirim. Sesudah berhasil, cocokkan nomor di agenda dengan dokumen.
- Jika koneksi terputus atau konfirmasi tidak lengkap, simpan salinan isian. Periksa agenda atau arsip dari tab lain sebelum mengirim ulang agar catatan tidak ganda.
- Untuk surat keluar, cocokkan Google Docs dan PDF pada nomor, tanggal, penerima, penandatangan, halaman terakhir dan QR bila digunakan. Jika salah satu tautan hilang, catat nomor surat dan waktu kejadian untuk admin.

## BMD dan cadangan

1. Sebelum perubahan besar, pastikan data selesai dimuat. Di bagian Cadangan pilih **Unduh cadangan data**. Beri nama berkas dengan tanggal dan waktu, simpan di lokasi sekolah dengan akses terbatas. Cadangan JSON ini hanya memuat data aplikasi BMD. Simpan template Excel dan dokumen lain secara terpisah.
2. Sesudah mengedit, tunggu pesan **Tersimpan di database**. Jika koneksi terputus, pertahankan tab sampai tersambung kembali. Unduh cadangan lokal bila ada perubahan yang belum tersimpan.
3. Jika ada konflik antarperangkat, hentikan penyuntingan bersama. Unduh cadangan lokal sebelum memuat ulang. Bandingkan perubahan dengan data terbaru dan masukkan kembali hanya perubahan yang masih diperlukan.
4. **Pulihkan dari cadangan** mengganti data dan memulai penyimpanan. Gunakan hanya setelah penanggung jawab menyetujui penggantian. Simpan cadangan terkini secara terpisah, cocokkan asal berkas dan jumlah barang, lalu pilih JSON yang benar. Setelah tersimpan, periksa ulang jumlah, nilai dan ruangan. Jangan memulihkan cadangan lama hanya untuk menyelesaikan konflik.

Untuk KIB, pilih tahun dan semester sebelum mengunduh. Periksa lembar B dan E, jumlah, harga, total dan penandatangan. Untuk KIR dan stiker, cocokkan ruangan dan jumlah unit sampai halaman terakhir.

## Tema dan pengembalian versi untuk pengelola teknis

Ubah token utama di [tema bersama](web/tema-bersama.css) pada cabang terpisah. Pastikan font tersedia dan perbarui versi URL aset yang berubah. Pertahankan warna status dan hasil cetak. Ikuti [panduan tes](tests/README.md), termasuk layar HP dan desktop serta pembandingan PDF.

Jika tampilan rusak setelah rilis, catat commit dan aplikasi terdampak. Di Cloudflare Pages pilih proyek yang tepat, buka riwayat deployment produksi dan pilih versi sukses terakhir yang sudah diverifikasi. Periksa kompatibilitas aset portal bersama dengan Surat dan BMD sebelum rollback. Setelah rollback, periksa status deployment dan buat PR pembalik perubahan bermasalah agar rilis berikutnya tidak membawanya kembali.

Rollback Pages tidak memulihkan database atau Worker. Untuk Worker, periksa versi aktif, binding, perubahan skema dan kompatibilitas data bersama pemilik sebelum memilih versi yang diketahui baik. Jangan menimpa D1 atau R2 untuk memperbaiki tampilan. Pastikan kuota Worker tersedia sebelum uji aplikasi produksi.

## Rancangan akses baru (belum aktif)
Belutmetik target domain belutmetik.sdn05tekarang.sch.id hanya untuk Super Admin. Akun dan Hak Akses akan memberikan Tidak Ada/Pemantau/Pengelola pada Humas, Pelayanan Publik, Surat, BMD, BOS, Mutu. Kepala sekolah masuk menggunakan akun pegawai sendiri dan pindah antar aplikasi berizin; Belutmetik tidak tersedia. Super Admin dapat pindah ke semua aplikasi dan kembali melalui verifikasi ulang tanpa akun tambahan. Gunakan prosedur aktif saat ini sampai migrasi terverifikasi; jangan menguji akun, sandi, atau domain produksi baru tanpa izin.

## Uji penerimaan PR #9 sebelum peluncuran

Panduan ini berlaku untuk versi uji. Domain baru belum dinyatakan aktif. Jangan membuka aplikasi produksi untuk mengikuti langkah uji lokal.

### Akses dan perpindahan

- Belutmetik hanya untuk Super Admin. Pada versi mandiri yang ditargetkan, masukkan kata sandi Super Admin dan verifikasi Turnstile saja. Identitas Super Admin ditampilkan otomatis saat pindah aplikasi dan kembali; tidak perlu mengetik username atau kode autentikator. Administrator tidak memerlukan akun pegawai kedua.
- Di menu akun dan hak akses, atur setiap aplikasi sendiri. **Tidak Ada** menutup akses. **Pemantau** memberikan laporan baca saja. **Pengelola** mengizinkan perubahan sesuai tugas. Hak kepala sekolah mengikuti akun pribadi.
- Tunggu penyimpanan selesai sebelum memilih **Pindah Aplikasi**. Kode berlaku lima menit. Super Admin menjalani verifikasi ulang melalui Belutmetik. Jika waktu habis, masuk kembali. Jangan membagikan URL perpindahan.
- Menu **Keamanan dan Sesi** menghitung sesi yang belum kedaluwarsa. Pilihan cabut seluruh sesi pegawai berlaku untuk semua perangkat milik akun tersebut. Pencabutan dicatat di log.
- Untuk uji pemulihan aset, simpan ekspor BMD secara privat. Siapkan basis data uji terpisah dan ekspor kondisi awalnya. Pastikan jumlah barang, nilai, urutan dan penandatangan cocok setelah pemulihan. Uji pengembalian dengan salinan kondisi awal. Jangan mengunggah cadangan ke Git atau menjalankan simulasi ini pada produksi.

### Konten dan pelayanan

Panel Humas menyimpan konten pada tabel portal yang sama. Tinjau status sebelum menyimpan. Kalender tidak memiliki status draf. Penghapusan Humas meminta konfirmasi dan menyimpan salinan internal. Gambar R2 tidak dihapus. Menu Dokumentasi menampilkan media berita dan slider.

Di Pelayanan Publik, bedakan rekap survei lama dari **IKM per semester**. Survei baru tetap ditutup sampai dokumen dan pedoman dikonfirmasi. Setelah aktivasi, publikasi hanya tersedia bagi Pengelola untuk semester selesai dengan minimal 10 respons atau ambang yang lebih tinggi. Gunakan CSV untuk rekap dan cetak untuk laporan agregat. Tindak lanjut internal tidak muncul di portal.

### BOS, Mutu dan Transparansi

1. Di BOS, pilih tahun dan sumber dana. Catat tanggal, tahap dan nominal penerimaan nyata. Formulir penerimaan menyimpan secara privat. Periksa seluruh pencairan sebelum menerbitkan ringkasan.
2. Pilih **Impor PDF** dan unggah RKAS per Tahap beserta Buku Pembantu Rincian Objek Belanja bulanan yang utuh. Sertakan kembali bulan yang pernah dilaporkan. Periksa pagu, cakupan, bulan nihil dan penerimaan. Bila pembacaan gagal, pertahankan laporan sebelumnya dan periksa format. Jangan mengubah dokumen resmi agar lolos validasi.
3. Di Mutu, pilih tahun dan XLSX. Cocokkan judul, identitas sekolah dan indikator. Periksa perubahan instrumen sebelum membandingkan skor. Rekomendasi dan lembar kerja dapat dicari lokal. Publikasi terbatas pada enam kode indikator yang diizinkan.
4. Centang pilihan terbit hanya setelah memeriksa pratinjau. Untuk membatalkan publikasi yang keliru, buka riwayat pada Ringkasan BOS atau Rapor Pendidikan. Pilih versi yang pernah terbit dan konfirmasikan. Data kerja terbaru tetap tersimpan, sehingga harus diperiksa kembali sebelum penerbitan berikutnya.

## Reproduksi lokal bagi pengembang

Gunakan Node 22 terbaru dengan SQLite, Tailwind CSS 3.4.17, Python dengan Playwright, Chromium, openpyxl dan ReportLab. Siapkan JSZip 3.10.1, pdfjs-dist 5.4.624 dan esbuild 0.25.12 di luar direktori publik. Ganti variabel berikut dengan lokasi dependensi lokal. Perintah hanya membangun dan menguji berkas lokal.

```sh
node belutmetik/bangun.mjs
node operasional/bangun.mjs "$JSZIP_MIN_JS" "$PDFJS_BUILD"
esbuild worker/worker.js --bundle --platform=browser --format=esm --outfile=dist/worker.mjs
bash tests/semua.sh "$JSZIP_MIN_JS" "$PDFJS_BUILD"
```

`JSZIP_MIN_JS` menunjuk ke jszip.min.js dan `PDFJS_BUILD` ke direktori build milik pdfjs-dist. Tanpa argumen kedua, pengujian PDF browser dilewati. Gunakan kedua argumen untuk uji lengkap. Keluaran aplikasi ada di dist per direktori. Worker memakai modul lintas direktori sehingga berkas worker.js saja tidak cukup. Jangan sajikan seluruh dist sebagai situs tunggal. Pertahankan sumber Surat di surat/ dan sinkronkan isi ke esurat/ selama kompatibilitas Pages diperlukan.
