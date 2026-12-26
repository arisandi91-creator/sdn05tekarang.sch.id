# Belutmetik — pusat kendali eksklusif Super Admin
Target belutmetik/ dan belutmetik.sdn05tekarang.sch.id. Migrasi aplikasi yang ada, bukan membuat panel admin kedua. Tidak ada akun kepala sekolah, pengawas atau operator di Belutmetik. Kepala sekolah mengakses enam aplikasi operasional melalui akun pribadi, sesuai izin. Rujuk ARCHITECTURE.md dan SPEC-KEAMANAN.md.

## Menu baseline
| Kelompok | Menu |
| --- | --- |
| Utama | Ringkasan; Pemantauan Aplikasi; Pusat Notifikasi; Evaluasi dan Tindak Lanjut |
| Data Induk | Profil Sekolah; Personel Sekolah; Impor Dapodik; Periode Administrasi |
| Aplikasi dan Akses | Aplikasi Sekolah; Akun dan Hak Akses |
| Keamanan | Log Aktivitas; Keamanan dan Sesi |
| Sistem | Cadangan dan Pemulihan; Kesehatan Sistem; Pengaturan |

Akun Pegawai dan Hak Akses digabung. Riwayat Perubahan menjadi bagian Log Aktivitas; ekspor laporan menjadi bagian Pemantauan Aplikasi. Profil dan Keluar tetap dropdown ikon akun, Pindah Aplikasi di sampingnya. Pertahankan tema/label/ukuran kontrol bersama dan responsif. Tidak ada data contoh produksi.

## Hak akses dan perpindahan
Form pengaturan pegawai memuat identitas, username, kata sandi baru opsional, serta pilihan Tidak Ada/Pemantau/Pengelola untuk masing-masing Humas, Pelayanan Publik, Surat, BMD, BOS, Mutu. Belutmetik tidak dapat dipilih. Perubahan izin aman terhadap konflik versi dan diaudit. Pertahankan kompatibilitas izin lama; migrasikan nilai boolean lama tanpa mengubah kewenangan yang sudah sah, dengan tes eksplisit.
Super Admin dapat membuka dan berpindah ke keenam aplikasi tanpa membuat akun tambahan, serta kembali ke Belutmetik dengan verifikasi kewenangan dan autentikasi ulang sesuai SPEC-KEAMANAN.md. Jangan memberikan kemampuan itu kepada pegawai. Akun Super Admin terpisah, login hanya dengan kata sandi yang ada dan Turnstile; identitas internal Super Admin otomatis dari server. Tidak ada input username atau 2FA. Saat pindah ke seluruh aplikasi dan kembali, tampilkan identitas Super Admin secara tetap dan konfirmasi kata sandi Super Admin serta Turnstile. Prosedur pemulihan resmi tetap dipertahankan. Jangan mengubah akun aktif tanpa persetujuan pemilik.

## Dasbor dan lima fitur yang disepakati
- Ringkasan dan Pemantauan: Humas (publikasi/draf/agenda); Surat (masuk/keluar/arsip/disposisi); BMD (inventaris, nilai, kondisi, penempatan); BOS (pagu, penerimaan, realisasi, kelengkapan); Mutu (indikator, rekomendasi, tindak lanjut); Pelayanan Publik (tamu, pengaduan, layanan, SKM); portal dan transparansi. Data aktual, periode, cakupan, waktu pembaruan, status belum tersedia, tautan ke aplikasi berwenang. Ekspor ringkasan sesuai izin.
- Log Aktivitas dan Keamanan dan Sesi: dua menu; audit dan pemantauan sesi sebagaimana spesifikasi keamanan. Riwayat perubahan penting, bukan merekam setiap klik. Tidak menyamakan sesi berlaku dengan sedang online.
- Pusat Notifikasi: pengaduan tertunda, data/laporan belum lengkap, impor gagal, keamanan, gangguan; berbasis kejadian atau pemeriksaan saat dibuka, bukan polling terus-menerus. Status baca/tindak lanjut dan deduplikasi; jangan menganggap notifikasi sebagai persetujuan wajib.
- Evaluasi dan Tindak Lanjut: catatan, penanggung jawab, tenggat, status, referensi aplikasi dan bukti penyelesaian. Desain koordinasi yang dapat digunakan secara sah oleh petugas tanpa memberi akses Belutmetik. Bedakan tindak lanjut internal dari data publik.
- Cadangan dan Pemulihan: status cadangan, ekspor privat sesuai izin, prosedur restore teruji di lingkungan terpisah, konfirmasi eksplisit dan rencana rollback; jangan restore produksi otomatis.
- Kesehatan Sistem: status aplikasi/Worker/D1/R2/Google, kuota dari sumber resmi yang dapat diakses, waktu pemeriksaan, kegagalan, status tidak diketahui jika belum diperiksa. Hindari pemeriksaan produksi berulang dan klaim uptime tanpa bukti.

## Data induk dan migrasi
Profil sekolah, personel, impor Dapodik, periode administrasi; tahun pelajaran berbeda dari tahun anggaran BOS dan tahun Rapor. Jangan menambah data pribadi siswa yang tidak diperlukan. Aplikasi Sekolah mengatur direktori publik secara terpisah dari hak akses. Pertahankan seluruh fungsi lama sampai modul pengganti lulus uji. Humas mengambil pengelolaan berita/pengumuman/kalender/slider; Pelayanan Publik mengambil rekap tamu/pengaduan/SKM. Belutmetik hanya memantau dan mengatur, tidak menjadi editor operasional utama. Migrasi web/belutmetik.html dan domain dilakukan setelah pengujian, kuota dan persetujuan deployment.

## Pengaturan — Tampilan
Super Admin mengelola dua tema independen: Tema Website untuk semua halaman portal utama dan Tema Aplikasi untuk seluruh enam aplikasi beserta Belutmetik (termasuk halaman publik Pelayanan Publik di domain aplikasi). Masing-masing punya versi, penerbitan dan reset sendiri; perubahan satu tidak memengaruhi yang lain. Pratinjau lokal sebelum simpan, konfirmasi penerbitan, versi/konflik dan audit, pemulihan tema awal. Warna dan font tervalidasi, tidak menerima CSS/URL bebas. Format cetak resmi dan warna semantik tetap. Publik hanya menerima CSS token, bukan data admin. Tidak ada polling atau pengaturan tema mandiri pada anak aplikasi.

## Pembagian pengelolaan data portal
Data Induk Belutmetik mengelola identitas, legalitas, sarana prasarana, Dapodik, personel, alamat, koordinat, kontak serta tautan dan nama akun media sosial. Perluas impor Excel Profil Sekolah sesuai struktur yang diverifikasi, dengan pratinjau dan penggabungan aman terhadap data manual. Visi dan misi bukan bidang yang dapat diubah dari Belutmetik; pengelolaan berada di Kelola Mutu. Publik hanya membaca data yang layak ditampilkan; gunakan versi, audit, cache dan data cadangan yang ditandai.
