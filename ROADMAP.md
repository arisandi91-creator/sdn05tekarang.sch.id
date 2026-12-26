# Roadmap penyelesaian SDN 05 Tekarang

Target pemilik: menuntaskan proyek dalam satu bulan masa langganan. Tanggal akhir persis belum dikonfirmasi. Fokus pada sistem stabil dan mudah dikelola, bukan menambah fitur tanpa kebutuhan. Baca AGENTS.md dan PROGRESS.md.

## P0 — Stabilitas, keamanan, biaya
- [x] Login bersama Surat/BMD dinonaktifkan pada server dan UI.
- [x] Pemulihan admin melalui ADMIN_RESET_KEY dan penguncian sesi pemulihan diterapkan; perbaikan expiry/race dasar sudah deploy.
- [ ] Tes regresi otomatis untuk login, hak akses, pemulihan, perpindahan aplikasi, logout, timeout dan retry; gunakan data uji terpisah.
- [ ] Audit lanjutan race autentikasi, penolakan bypass, expiry/rotasi recovery, dan integritas data saat gagal.
- [ ] Verifikasi deployment Pages/Worker terkini, dokumentasikan rollback yang aman.
- [x] Uji lokal jumlah permintaan beranda dan hilangkan POST otomatis kalender setelah GET gagal.
- [x] Simulasikan pembatasan baca BMD, keputusan penjaga e-Rapor dan cache berita terpisah.
- [ ] Audit sumber request dan penghematan kuota; jangan naik paket. Ukur sebelum/sesudah jika data tersedia.
- [x] Pemilik berhasil login dan berpindah antar aplikasi pada alur yang dicoba.
- [ ] Uji browser produksi terbatas setelah kuota aman. Jangan reset sandi nyata tanpa izin pemilik.

## P1 — Tema dan pengalaman pengguna
- [x] Token tema pusat dibuat, warna/font awal dipertahankan.
- [x] Portal, Belutmetik, panel dan sebagian besar CSS lokal Surat/BMD sudah menggunakan token.
- [ ] Selesaikan audit sisa hard-coded warna/font pada semua halaman dan komponen dinamis. Pertahankan warna status, logo, cetak.
- [x] Uji sementara warna tombol dan font judul beranda di Chromium, termasuk pemulihan nilai awal.
- [ ] Uji perubahan tema sementara secara lokal, lalu kembalikan warna merah dan Inter.
- [ ] Audit tampilan desktop/HP, navigasi, label, formulir, pesan gagal/sukses, empty state, aksesibilitas dasar.
- [x] Uji fokus kolom identitas Surat dan bandingkan raster KIR serta dua stiker BMD dengan 8698e06.
- [x] Periksa kelengkapan dan perbandingan raster KIR serta stiker untuk 60 barang lintas halaman.
- [ ] Periksa PDF/cetak Surat dan cetak BMD/stiker terhadap tampilan acuan; jangan ubah format resmi.

## P1 — Audit fungsional
- [ ] Portal publik: beranda, profil/personel, berita, pengumuman, kalender, kontak, layanan, daftar aplikasi, gambar dan tautan.
- [ ] Belutmetik: pengelolaan konten, slider, pegawai/Dapodik, akun dan hak akses, pengumuman, kalender, daftar aplikasi, e-rapor dan layanan.
- [x] Simulasi pencarian agenda masuk, keluar, arsip serta respons sukses, gagal dan tidak lengkap untuk undangan.
- [x] Uji pergantian tahun WIB serta penyimpanan surat masuk dan arsip saat respons gagal, tidak lengkap dan sukses.
- [ ] Surat: login, data awal, agenda masuk/keluar, generator, arsip, verifikasi QR publik, pengaturan dan cetak.
- [x] Ekspor Excel KIB B dan E untuk tiga periode dengan simulasi perubahan pilihan saat proses berjalan.
- [x] Uji antrean penyimpanan BMD, konflik, respons revisi dan koneksi gagal dengan API tiruan.
- [ ] BMD: login, ringkasan, kode aset, barang, penyimpanan, konflik revisi, sinkron/offline, ekspor/cetak dan stiker.
- [ ] Periksa semua halaman aktual yang ditemukan dari tree; daftar di atas bukan batas inventaris. Catat masalah, perbaiki dan uji.
- [x] Investigasi kalender lokal dengan data tiruan dan kegagalan jaringan.
- [ ] Periksa kalender produksi setelah kuota aman.

## P2 — Penyelesaian dan serah terima
- [x] Dokumentasi sederhana untuk admin, pengaturan akun, pemulihan sandi, perubahan tema, backup dan rollback.
- [x] Tambahkan panduan tes lokal dan pemeriksaan sintaks serta regresi Node pada workflow PR.
- [x] Gabungkan pemeriksaan Node, build CSS, Chromium, PDF BMD dan Excel dalam tests/semua.sh serta jalankan semuanya.
- [ ] Rapikan instruksi build/test dan tambah validasi otomatis yang relevan tanpa memperkenalkan biaya atau dependensi besar.
- [ ] Audit final keamanan, responsif, link rusak, performa dan regresi.
- [ ] Ringkas daftar fitur terverifikasi, batasan yang tersisa, langkah pemilik, status deployment final.

## Pola pelaksanaan
Kerjakan P0 dan tugas P1 yang independen dalam batch. Jika terblokir akses/kuota, pindah ke tes lokal, dokumentasi atau audit CSS. Jangan menunggu "OK" per langkah. Bila lingkungan Codex tidak memiliki izin merge/deploy, siapkan PR teruji dan laporkan hanya tindakan minimum yang dibutuhkan pemilik. Setiap tanda centang memerlukan bukti yang dicatat di PROGRESS.md.
