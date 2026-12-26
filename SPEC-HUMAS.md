# Kelola Humas — spesifikasi awal disepakati
Target humas/, humas.sdn05tekarang.sch.id. Memindahkan pengelolaan konten dari Belutmetik ke aplikasi tugas pegawai, bukan mengganti portal publik atau menyalin data.

## Menu
Ringkasan; Berita; Pengumuman; Kalender; Slider; Dokumentasi. Informasi media sosial dikelola sesuai kebutuhan konten, pertahankan tautan/username asli. Dokumentasi adalah pengembangan bertahap, gunakan penyimpanan yang sudah ada jika sesuai.
Pemantau membaca daftar/laporan sesuai izin. Pengelola menambah, mengubah, menerbitkan dan menghapus sesuai kewenangan. Super Admin dapat berpindah dengan identitas sendiri; Belutmetik memantau tanpa persetujuan publikasi rutin.
## Migrasi dan aturan
Pertahankan API publik berita, pengumuman, kalender dan slider, URL publik, data D1/R2, format WIB, status terbit/draf/selesai, jadwal dan kedaluwarsa, running text, SEO dan media. Pindahkan handler dan UI yang sudah ada; audit fungsi lama, versi data, konflik, idempotensi, validasi upload, XSS dan izin server sebelum mengaktifkan endpoint tugas. Jangan membuka endpoint admin kepada pegawai; buat aksi berscope humas dengan whitelist. Jangan tampilkan draf atau data internal ke API publik. Terapkan audit dan riwayat; foto anak dan media privat tidak dipublikasikan tanpa kewenangan. Uji publikasi, hapus/ubah, jadwal, rollback, akses Pemantau dan penolakan lintas scope. Pindahkan tautan/menu setelah aplikasi teruji.
