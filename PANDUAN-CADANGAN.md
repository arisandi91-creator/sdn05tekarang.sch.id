# Panduan cadangan dan pemulihan sebelum rilis
Status: prosedur operasional; bukan bukti cadangan produksi sudah dibuat atau pemulihan penuh sudah teruji.

## Cakupan
| Komponen | Yang harus dicadangkan | Batasan |
| --- | --- | --- |
| D1 | Seluruh skema, data, indeks, trigger, riwayat dan referensi | Ekspor BMD dari Belutmetik bukan cadangan D1 |
| R2 | Objek asli, nama objek, ukuran, metadata dan daftar referensi | Ekspor D1 tidak menyalin objek |
| Google | Dokumen, template, folder, ID dan izin yang diperlukan | Salinan SQL tidak menyalin dokumen |
| Worker dan Pages | Revisi kode, versi deployment, root/build, domain, binding, daftar nama secret | Nilai secret tidak masuk Git, log, atau manifest |
| Belutmetik | Ekspor BMD, versi konfigurasi, catatan audit | Ekspor BMD hanya barang, tanda tangan konfigurasi dan revisi |

## Prosedur cadangan dan pemulihan
Keputusan pemilik 27 Desember 2026: ekspor independen D1/R2/Google dan uji pemulihan terpisah dilaksanakan setelah rilis. Sebelum rilis tetap verifikasi titik pemulihan D1, keberadaan dokumen asli, inventaris R2, kuota dan rollback kode. Ketentuan di bawah mengenai ekspor dan uji pemulihan menjadi tugas pemeliharaan pascarilis, bukan penghalang rilis tersendiri. Risiko residual kehilangan data jika pemulihan bawaan tidak tersedia tetap berlaku.
1. Verifikasi akun, proyek, paket gratis, kuota, domain, repositori sumber serta versi Worker/Pages yang aktif melalui metadata pengelolaan. Jangan melakukan percobaan berulang pada endpoint produksi.
2. Identifikasi titik pemulihan D1 yang tersedia dan buat ekspor privat melalui mekanisme resmi yang didukung paket aktif. Jangan menganggap retensi atau pemulihan tersedia tanpa pemeriksaan. Catat waktu UTC/WIB, ukuran, checksum SHA-256, identitas sumber dan jumlah tabel/baris tanpa mencatat isi privat.
3. Inventarisasi R2 dan Google; gunakan salinan privat yang diotorisasi, periksa referensi silang dan objek yang hilang. Simpan cadangan terenkripsi dalam penyimpanan sekolah berakses terbatas, bukan GitHub, Pages, folder publik atau chat. Jangan menambah biaya tanpa izin.
4. Uji pemulihan pada SQLite/lingkungan terpisah yang tidak memiliki binding produksi. Bandingkan skema, jumlah baris, integritas relasi, referensi dokumen dan media, versi data, serta fungsi login dengan kredensial sintetis. Jangan memulihkan token sesi aktif ke lingkungan pengujian. Jangan membiarkan kredensial asli digunakan oleh lingkungan uji.
5. Catat waktu pemulihan, hasil setiap tes, ketidaksesuaian, penanggung jawab dan titik rollback. Jika satu komponen belum teruji, nyatakan cakupan parsial; tahan perubahan destruktif yang memerlukan pemulihan teruji.
6. Setelah persetujuan dan kuota aman, rilis backend kompatibel dahulu, kemudian frontend dalam batch. Uji terbatas, tanpa data nyata baru atau pengiriman survei palsu. Pertahankan jalur Surat esurat/ dan layanan lama sampai pengganti terverifikasi.

## Jika terjadi kegagalan
- Hentikan rilis lanjutan; jangan otomatis menghapus tabel, mengganti secret, memulihkan data, atau mengulangi mutasi.
- Identifikasi apakah kegagalan berasal dari frontend, Worker, data atau integrasi eksternal. Rollback kode ke versi yang tercatat bila kompatibel dengan data terkini; perubahan skema aditif tidak otomatis dibalik.
- Jika data perlu dipulihkan, perkirakan perubahan sah setelah titik pemulihan dan rencanakan rekonsiliasi. Cadangkan keadaan saat ini terlebih dahulu; minta persetujuan eksplisit pemilik sebelum restore produksi. Cabut sesi terdampak sesuai kebijakan keamanan; jangan memulihkan sesi kedaluwarsa/tercabut.
- Verifikasi kembali akses, data, media, dokumen dan cache setelah pemulihan. Catat hasil sebenarnya.

## Bukti yang tersedia
Tes tests/pemulihan.test.mjs memeriksa ekspor BMD privat, pemulihan barang dan konfigurasi tanda tangan ke DB simulasi terpisah, rollback isi barang dan revokasi sesi. Tidak mencakup snapshot penuh D1, R2, Google atau pemulihan produksi. Pengujian tambahan dan verifikasi kuota tetap diperlukan.

## Rekonsiliasi media R2 (tanpa penghapusan otomatis)
Jalankan hanya setelah kuota, hak akses dan cadangan diverifikasi. Gunakan ekspor D1 dan inventaris R2 privat dari periode yang sama, bukan pemindaian berulang melalui Worker.
- Catat nama objek, ukuran, waktu unggah, metadata dan checksum jika tersedia; jangan menganggap ETag selalu SHA-256. Kelompokkan objek berdasarkan awalan berita/, slider/ dan personel/; pertahankan awalan yang belum dikenali.
- Bentuk himpunan referensi dari seluruh data aktif maupun draf di berita.gambar, slider.gambar dan personel_meta.foto. Sertakan arsip Humas dalam versi_data, versi dan cadangan yang masih dalam retensi, konfigurasi, referensi portal lama dan dokumen lain yang relevan. Dekode parameter media pada URL dengan parser URL, validasi nama objek dan asal; jangan menggunakan pencarian substring sebagai bukti bahwa objek tidak dirujuk. Referensi di luar kontrak harus ditinjau manual.
- Kelompokkan hasil menjadi dirujuk dan tersedia, dirujuk tetapi hilang, kandidat tidak dirujuk, atau belum dapat dipastikan. Objek hilang menjadi prioritas pemulihan; jangan hapus referensinya otomatis. Kandidat tidak dirujuk bukan izin penghapusan.
- Jika transaksi unggahan sebelumnya berakhir tidak pasti, pertahankan objek dan periksa data serta audit dari snapshot terbaru. Jangan mengulang mutasi atau menghapus objek karena respons timeout saja.
- Sebelum usulan penghapusan, buat cadangan objek, tetapkan masa tunggu dan retensi bersama pemilik, pastikan tidak ada unggahan/restore bersamaan, lalu periksa ulang referensi dan identitas objek. Minta persetujuan eksplisit atas daftar final; hentikan bila ada perubahan atau data tidak lengkap. Jangan menjalankan penghapusan massal atau lifecycle rule untuk awalan aktif.
- Simpan manifest privat berisi waktu, sumber, hitungan per kategori, ketidakpastian, keputusan, dan bukti pemulihan. Jangan commit manifest berisi nama objek nyata, URL privat atau informasi personel.
Status: prosedur rekonsiliasi, belum dijalankan pada produksi. Tes kompensasi R2 menggunakan objek tiruan dan tidak membuktikan cadangan maupun inventaris produksi lengkap.
