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
