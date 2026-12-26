# Roadmap penyelesaian SDN 05 Tekarang

## Bukti lokal PR #9 sampai cae3675

- [x] Jalankan Worker dengan D1 simulasi, uji izin tiga tingkat, perpindahan pegawai dan Super Admin, pencabutan sesi, pengulangan simpan serta konflik.
- [x] Bangun Belutmetik dan empat panel tambahan. Uji delapan menu Belutmetik, Pemantau Surat/BMD, formulir panel serta perpindahan bolak-balik dengan layanan simulasi.
- [x] Uji terbit, riwayat dan pemulihan publikasi BOS/Mutu tanpa menimpa data kerja. Periksa invalidasi ETag, angka nihil, semester IKM, filter tahun serta batas agregat publik.
- [x] Uji PDF dan XLSX sintetis di browser. Jalankan uji simpan Surat, cetak KIR dan stiker, ekspor KIB, pemulihan dan pengembalian BMD di basis data lokal.
- [ ] Verifikasi privat dengan dokumen sekolah yang diizinkan dan disamarkan. Prioritaskan variasi kolom dan halaman ARKAS, Rapor Pendidikan, dasar hukum SKM serta maklumat. Jangan menaruh berkas asli di repositori.
- [ ] Uji transaksi R2 dan Google, batas D1, pemulihan seluruh ekosistem, domain, tautan, autentikasi ulang kata sandi Super Admin dan Turnstile setelah izin pemilik dan verifikasi kuota. Pertahankan jalur lama sampai uji penerimaan selesai.

## Roadmap aktif — baseline 26 Desember 2026
- [x] Reproduksi dan perbaiki referensi tes simpan Surat ke direktori surat. Pratinjau Pages Surat lulus pada 6e176f3 dengan salinan esurat/ yang diuji. Pertahankan sampai root Pages bermigrasi.
Arsitektur dan prioritas ini menggantikan urutan paket lama bila bertentangan. Checklist historis di bawah tetap dipertahankan sebagai bukti; jangan mengulang pekerjaan yang sudah teruji. Semua item target berikut belum dianggap selesai hanya karena spesifikasi disimpan.
- [x] Dokumentasikan baseline: Belutmetik eksklusif Super Admin; enam aplikasi operasional; Humas/Layanan dipisah; matriks izin; Super Admin pindah semua aplikasi dan kembali; lima fitur kendali; backend bersama.
- [ ] Fondasi bersama: audit CI branch, modularisasi bertahap Worker, izin Tidak Ada/Pemantau/Pengelola dan migrasi boolean, identitas Super Admin lintas aplikasi tanpa akun tambahan, kode pindah/verifikasi ulang kata sandi/revokasi (tanpa username wajib atau 2FA Super Admin), audit log terpusat, versi/idempotensi. Uji negatif pegawai menuju Belutmetik dan Pemantau menulis.
- [ ] Belutmetik: pindah ke belutmetik/, dasbor dan menu SPEC-BELUTMETIK.md; data induk, akun/hak akses gabung; log/keamanan, notifikasi, evaluasi/tindak lanjut, backup/pemulihan, kesehatan sistem. Pertahankan panel lama sampai migrasi teruji.
- [ ] Humas: pindahkan UI/aksi berita, pengumuman, kalender, slider, dokumentasi; jaga endpoint publik dan data; audit izin, publikasi dan media.
- [ ] Pelayanan Publik: pindahkan tamu dan pengaduan, standar resmi, SKM/IKM, laporan, tindak lanjut dan QR; pertahankan layanan lama sampai pengganti siap.
- [ ] Surat/BMD: tuntaskan regresi rename surat/, autentikasi dan cache, konflik penyimpanan, draf, audit, idempotensi nomor/unggah, cadangan, browser dan cetak. Jangan membuang kontrol revisi BMD yang sudah tersedia.
- [ ] BOS: RKAS per Tahap, Buku Pembantu Rincian Objek Belanja bulanan termasuk nihil, penerimaan aktual dan versi RKAS; BKU/pajak opsional sesuai revisi SPEC-BOS.md. Lanjutkan parser dan tes yang sudah dibuat.
- [ ] Mutu: importer XLSX sesuai SPEC-MUTU.md, rekomendasi internal, PBD, publikasi whitelist.
- [ ] Transparansi: portal publik, agregat terverifikasi, cakupan, revisi, cache, audit dan uji kebocoran.
- [ ] Integrasi: uji Node/SQLite, browser desktop/HP, semua scope/peran, perpindahan Super Admin dan pegawai, data/privasi, cetak, backup/rollback; catat bukti.
- [ ] Deployment: cek kuota setelah 27 Des 07 WIB, paket gratis, konfigurasi root/build Pages dan Worker, domain, CORS/Turnstile, migrasi kompatibel dan rollback; jangan deploy atau merge tanpa verifikasi yang berlaku. Hapus/alihkan URL lama hanya setelah tujuan aktif. DASI tetap independen.

## Checklist terdahulu (riwayat dan pekerjaan tersisa)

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

## Paket lanjutan disepakati 26 Desember 2026 — prioritas sebelum launching
Keputusan terbaru menggantikan rancangan lama yang melibatkan DASI SPJ atau persetujuan Belutmetik. Tidak ada integrasi DASI. Baca SPEC-BOS.md, SPEC-MUTU.md, SPEC-LAYANAN.md. Pertahankan seluruh checklist yang belum selesai di atas.
- [ ] Belutmetik: audit semua menu dan perbarui sidebar kelompok Utama, Konten Website, Data Sekolah, Aplikasi dan Akses, Sistem; pertahankan Rekap Layanan dan fungsi lama sampai penggantinya tersedia, jangan menambah admin portal baru. Ikon seragam, profil kanan atas, tabel/paginasi/formulir sesuai DESIGN.md. Tambah hak akses bos/mutu/layanan melalui Aplikasi Sekolah dan Akun Pegawai; uji izin server dan perpindahan semua aplikasi. Jangan mengganggu login yang sudah berhasil.
- [ ] Portal: audit header ramping, footer merah aksen emas, foto asli, pengumuman running text, berita terpisah, kalender proporsional, buku tamu, label sosial, SEO dan tautan; cek btk/btkp/btu/cek/lacak/pengaduan/layanan/maintenance. Jangan hapus fungsi lama tanpa inventaris. Tambahkan menu Transparansi.
- [ ] BOS: aplikasi dan parser PDF RKAS/BKU mandiri, validasi dan publikasi langsung oleh bendahara; fixture sintetis; uji dokumen asli privat bila tersedia.
- [ ] Mutu: aplikasi kepala sekolah, kontrak importer dan ringkasan langsung terbit; uji file Rapor Pendidikan asli setelah tersedia.
- [ ] Layanan: aplikasi publik/petugas, lima standar resmi dan lima rancangan tambahan, SKM sembilan unsur, IKM, laporan, QR, pengaduan. Hapus survei lama setelah tujuan aktif, tanpa redirect.
- [ ] Transparansi: web/transparansi.html dengan ringkasan BOS, Mutu, Pelayanan Publik. API publik whitelist agregat saja; cache ringkasan, invalidasi setelah simpan, tahun/periode/kelengkapan dan status kosong jelas. Tidak ada angka demo di produksi. D1 migrasi aditif, transaksi publikasi, audit aktor/versi/tanggal, rollback, hak akses dan pengujian negatif. Tidak ada persetujuan admin.
- [ ] Infrastruktur: rencanakan Pages bos/mutu/layanan, domain dan CORS/Turnstile allowlist sesuai scope; cek kuota/paket gratis dan izin dahulu. Jangan mengubah DNS atau deploy jika akses tidak ada; dokumentasikan langkah minimum pemilik. Jangan mengalokasikan layanan berbayar. UI offline/mock dan tes integrasi lokal terlebih dahulu.
- [ ] Dokumen resmi: pemilik/ChatGPT menyiapkan revisi SK, Maklumat, SOP; Codex siapkan tampilan data, kuesioner, laporan dan template QR. Jangan menandatangani atau menerbitkan draf sebagai resmi.
- [ ] Launching: uji seluruh halaman, izin, login/pindah, privasi, akurasi data dan IKM, noindex/sitemap, link, HP/desktop, cetak, backup/rollback, kuota, subdomain aktif dan dokumen resmi. Catat bukti; jangan mengklaim selesai tanpa uji. Kerjakan batch independen bila ada blocker.

- PR 9 • Fondasi izin 0/1/2 dan sesi terpisah diuji lokal. Lanjutkan uji browser Pemantau, pemulihan dan verifikasi lintas domain setelah konfigurasi disetujui.

- PR 9 • Halaman Transparansi dan API ringkasan diuji lokal. Lanjutkan impor file, riwayat koreksi, kategori dan cakupan SKM.

- PR 9 • Delapan menu pusat kendali diuji lokal. Perlu pemulihan teruji, ekspor, notifikasi lanjutan dan pemeriksaan infrastruktur setelah akses tersedia.

- PR 9 • Panel empat aplikasi baru lulus simulasi lokal termasuk pratinjau XLSX. Lanjutkan kelengkapan impor PDF, penghapusan konten aman, layanan publik, ekspor dan pemeriksaan kesetaraan fitur sebelum penghentian jalur lama.

- PR 9 • SKM baru diuji offline. Tersisa verifikasi dokumen resmi, pengecualian beralasan, tindak lanjut, ekspor dan QR setelah URL aktif.

- PR 9 • Verifikasi bolak-balik Super Admin dan dua tampilan Pemantau lulus simulasi. Verifikasi CI salinan esurat, hapus salinan setelah root Pages migrasi ke surat dan lulus uji.

- PR 9 • Impor teks PDF BOS dan publikasi berversi lulus fixture sintetis. Prioritas verifikasi privat format ARKAS, angka dan judul kolom, halaman tanda tangan serta bulan nihil. CI 6e176f3 lulus seluruhnya.

- PR 9 • Simulasi 3.000 entri BMD, simpan ulang dan pembatalan transaksi agenda lulus. Lanjutkan verifikasi batas D1 serta rekonsiliasi unggahan eksternal saat aman.

- PR 9 • Pemulihan dan rollback BMD lulus di dua basis data simulasi. Masih perlu rencana dan simulasi pemulihan D1 lengkap serta media R2.

- PR 9 • Pembacaan rekomendasi internal secara lokal, tindak lanjut dan ekspor agregat IKM tersedia. Validasi pengisian pada workbook sekolah dan pedoman resmi SKM belum dilakukan.

## Penyesuaian autentikasi prioritas sebelum rilis
- [ ] Sesuaikan kode PR #9 dengan kebijakan password-only Super Admin (tetap Turnstile), identitas internal otomatis, tanpa ADMIN_USERNAME/ADMIN_TOTP_SECRET sebagai prasyarat. Hilangkan kebutuhan input username/kode autentikator dari login dan transfer admin, pertahankan akun dan alur pegawai. Uji seluruh jalur, isolasi aktor/scope, recovery, rate limit dan audit. Jangan mengaktifkan 2FA sebelum pemilik meminta. Tidak menyentuh konfigurasi produksi.

## Tampilan global
- [ ] Uji pengaturan Tampilan Belutmetik, publikasi dua tema independen Website/Aplikasi, cache/fallback, isolasi akses, kontrak stylesheet dan perubahan tema di portal serta tujuh panel dengan browser; uji cetak resmi dan kuota sebelum aktivasi.

## Gerbang mutu bahasa sebelum rilis
- [ ] Inventarisasi seluruh teks pengguna pada portal, tujuh panel, Worker, formulir publik, laporan, ekspor dan cetak; buat glosarium lintas aplikasi, koreksi EYD/KBBI tanpa mengubah kontrak data, periksa tampilan dan teks dinamis di browser, lalu lakukan tinjauan manual akhir. Target: nol kesalahan bahasa yang diketahui; jangan mengklaim kesempurnaan tanpa bukti.

## Sentralisasi data portal dan pembagian kewenangan — keputusan pemilik 26 Desember 2026
- [ ] Belutmetik/Data Induk: kelola identitas, legalitas, data Dapodik, personel, sarana prasarana, alamat, koordinat, kontak dan tautan/akun media sosial dari satu sumber data berversi. Perluas impor Excel Profil Sekolah sesuai format yang terverifikasi; jangan mengarang kolom atau mengunggah dokumen asli ke GitHub. Data yang tidak tersedia dari Excel dapat diubah manual sesuai kewenangan.
- [ ] Kelola Mutu: visi dan misi sekolah dikelola kepala sekolah melalui akun pribadi dengan izin Pengelola Mutu, pratinjau, validasi, versi, audit dan publikasi langsung tanpa persetujuan Belutmetik. Pemantau hanya membaca. Pertahankan isi resmi yang ada sampai perubahan sah diterbitkan. Sinkronkan visi/misi pada Beranda dan Profil; motto yang berbeda tidak otomatis ditimpa.
- [ ] Audit sumber portal: web/data-sekolah.js masih memuat data statis; profil.html menggabungkan data tersebut dengan personel_list dan statistik impor, tetapi keterangan rombel dapat tertinggal. Beranda, Berita, Kontak, header/footer memakai data bersama statis. Kembangkan kontrak publik whitelist, cache, fallback dan status pembaruan tanpa polling; jangan bocorkan data privat. Pertahankan Humas untuk berita/pengumuman/kalender/dokumentasi dan Pelayanan Publik untuk standar/jam pelayanan, buku tamu, pengaduan dan SKM. Selaraskan tautan layanan lama dan sitemap setelah pengganti teruji. Uji hak akses, konflik versi, publikasi, cache dan browser secara lokal sebelum rilis.


## Gerbang regresi browser CI — 3eb8b34
- [x] Tambahkan job browser pada workflow PR dengan dependensi build rilis dan riwayat pembanding cetak.
- [ ] Verifikasi eksekusi job browser, perbaiki skenario yang gagal, dan ulangi sampai lulus tanpa melemahkan assertion.
- [ ] Lengkapi audit keamanan, bahasa, dokumen privat, kuota dan cadangan sebelum merge.

- [x] Identifikasi kegagalan instalasi Playwright pada Ubuntu 26.04 dan patok runner browser Ubuntu 24.04 (dfab61b).
- [ ] Konfirmasi instalasi dan semua skenario browser pada runner baru; gerbang rilis tetap terbuka.

- [x] Perbaiki tanggal berita default WIB dan validasi tanggal masukan (65e93cb); tambahkan regresi (39bcdde).
- [ ] Verifikasi regresi baru dan audit revokasi saat mutasi Humas/Layanan serta transaksi R2.

- [x] Jalankan suite Chromium pada CI; selaraskan tiga ekspektasi bahasa lama berdasarkan log 51974603709.
- [ ] Investigasi perbedaan raster KIR/stiker terhadap 8698e06, pertahankan pembanding dan verifikasi ulang seluruh suite.

- [x] Tambahkan diagnosis raster per jenis cetak dan artefak PDF sintetis pada kegagalan CI (e1ac302, f5afaa3).
- [ ] Bandingkan artefak acuan/aktual; pulihkan format resmi bila berubah, tanpa mengganti baseline diam-diam.

- [x] Tambahkan pemeriksaan sesi dan izin atomik pada mutasi redaksi serta tes pencabutan tepat sebelum batch (f70fd07, bdcac9d).
- [ ] Verifikasi CI penguatan redaksi dan selesaikan audit R2 serta batas kedaluwarsa sesi.
- [ ] Bandingkan bukti cetak sintetis artefak 17922890581 dari run 51975102920; empat raster berbeda.

- [x] Diagnosis artefak cetak menunjukkan hanya latar kertas berubah; pertahankan latar acuan statis (74343bd).
- [x] Verifikasi regresi Node penguatan otorisasi redaksi dan build lima aplikasi (51975375704, job syntax).
- [ ] Verifikasi raster setelah perbaikan dan tuntaskan audit R2 serta gerbang rilis lainnya.

- [x] Kompensasi unggahan R2 redaksi ketika transaksi pasti ditolak; tambah tes R2 tiruan (3818b8e, 27eb88a).
- [ ] Verifikasi CI regresi R2; audit jalur admin/personel dan rekonsiliasi hasil transaksi tidak pasti tanpa penghapusan massal.

- [x] Verifikasi seluruh regresi browser/cetak pada 51975620615.
- [x] Tambahkan pemeriksaan sesi atomik, audit dan kompensasi R2 jalur unggahan admin lama (38b43b3, 4ddf0eb).
- [ ] Verifikasi CI terbaru, audit konflik versi jalur lama dan susun rekonsiliasi R2 yang aman.

- [x] Dokumentasikan prosedur rekonsiliasi R2 tanpa penghapusan otomatis (aac6cc6).
- [x] Tolak edit konten admin lama yang ID-nya sudah hilang; tambah regresi (7a4ba4b, 75b3fb0).
- [ ] Verifikasi CI terbaru dan konflik versi lintas jalur lama/baru; rekonsiliasi produksi hanya setelah gerbang kuota dan cadangan.


### Gerbang konflik redaksi lintas aplikasi
- [x] Terapkan versi data bersama, guard sesi dan mutasi bersyarat pada Berita, Pengumuman, Kalender dan Slider di Belutmetik dan Humas.
- [x] Tambah regresi simpan/hapus lintas aplikasi dan penolakan jalur alternatif (f760f0d).
- [ ] Verifikasi CI terbaru, balapan tepat sebelum batch, draf browser saat konflik dan kesetaraan arsip penghapusan; jangan merge sebelum semua gerbang rilis terpenuhi.

- [x] CI 51978403667 lulus pada 503276a: arsip penghapusan, balapan simpan/hapus dan kompensasi R2 simulasi.
- [ ] Verifikasi regresi draf browser Humas c17569c dan tambahkan pemeriksaan Belutmetik; verifikasi konfigurasi dan kuota sebelum rilis.
