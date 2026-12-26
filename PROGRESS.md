# Progres SDN 05 Tekarang — serah terima 26 Desember 2026 (WIB)

Basis kode sebelum dokumen serah terima: main `88599fe53425be210a5f312cec541a3116d0383f`. Selalu cek HEAD baru. Dokumen ini merekam pekerjaan yang dilaporkan dan diverifikasi pada sesi sebelumnya; bukan sertifikat bahwa semua fungsi produksi telah diuji.

## Titik lanjut PR #9

Cabang `codex/fondasi-ekosistem` melanjutkan c809b13. Perubahan sampai cae3675 diuji secara lokal. Sumber Surat berada di `surat/`, salinan kompatibilitas sementara di `esurat/`. Belutmetik dibangun dari panel lama, Worker memakai modul dan perlu dibundel bersama dependensi lokal. Perintah ada di PANDUAN.md. Catatan per kelompok terbaru berada di bagian akhir. Informasi produksi pada bagian historis tidak menyatakan status build PR.

## Arsitektur historis
- Portal sekolah dan admin: web/ (Belutmetik: web/belutmetik.html). Surat: esurat/. BMD: bmd/. API: worker/worker.js, Worker sdn05-api. D1 dan R2 melalui binding, beberapa integrasi GAS. Ada worker/penjaga-erapor.js yang perlu diaudit terpisah.
- Cloudflare Pages: sdn05tekarang, sdn05-surat, sdn05-bmd. Produksi dari main. Worker diunggah melalui API pengelolaan; belum ada alur deploy Worker otomatis yang terverifikasi.
- Workflow yang ada: .github/workflows/build-css.yml, validate-internal.yml, validate-security.yml. Periksa trigger aktual. web/BUILD-CSS.md dan DESIGN.md adalah rujukan.

## Riwayat perbaikan
| Commit | Perubahan dan hasil |
|---|---|
| 52d9917 | Login pindah aplikasi, timeout 20 detik, pemulihan kode pindah, penanganan respons lambat; BMD sinkron 60 detik. 10 simulasi login dan 5 simulasi BMD lulus. Tiga Pages pernah dikonfirmasi deploy. Bug freeze nyata belum diuji ulang. |
| 7be1bf7 | Worker: turnstile_config tidak membutuhkan D1; inisialisasi schema memakai WeakMap per binding. Mock lulus; efisiensi aktual bergantung kestabilan referensi binding. Ini mengurangi operasi D1, bukan jumlah invocation Worker. |
| 9aea1c6 | Cache publik sessionStorage dan deduplikasi fetch untuk aplikasi (5 menit) dan pengumuman (1 menit), timeout 12 detik, 5 mock lulus. |
| e8f3d54 | Token warna/font pusat dalam web/tema-bersama.css; portal, Belutmetik dan panel memakai token. |
| c5cd1fb | Hapus login bersama Surat/BMD di server dan UI, cabut validitas sesi bersama lama. Belutmetik admin tetap terpisah. 6 simulasi sesi lulus. Worker dan tiga Pages terkonfirmasi. |
| c2bc47c | Pemulihan admin satu kali, sesi khusus terpisah, warning wajib ganti sandi, pencabutan sesi admin lama. 8 mock lulus. Secret ADMIN_RESET_KEY dibuat nonaktif; ADMIN_KEY tidak diubah. Worker dan tiga Pages terkonfirmasi saat itu. |
| 88599fe | Sesi pemulihan kedaluwarsa tidak menghalangi login normal; penerbitan sesi admin memeriksa hash kata sandi terverifikasi. Tema layar lokal Surat/BMD dan font panel lebih terpusat. 7 mock dan sintaks lulus, Worker berhasil di-deploy dan seluruh nama binding dipertahankan. Status Pages untuk commit ini belum diperiksa. |

## Keadaan operasional terakhir
- Binding Worker: ADMIN_KEY, ADMIN_RESET_KEY, DB, GAS_KEY, GAS_URL, MEDIA, TURNSTILE_SECRET, TURNSTILE_SITEKEY. Jangan catat nilainya.
- Pemulihan: pemilik mengedit ADMIN_RESET_KEY menjadi sandi sementara unik minimal 12 karakter, deploy, login melalui Turnstile, wajib mengganti sandi minimal 8 karakter, lalu login ulang. Sesi khusus 15 menit dan tidak berhak mengelola API. Kunci lama tidak boleh dipakai ulang. ADMIN_KEY tetap. Jangan mengaktifkan reset untuk tes produksi.
- Saat cek 26 Des, tersedia satu akun pegawai dengan akses Surat dan BMD. Jangan menganggap jumlah ini masih tetap. Pengaturan akun dari Belutmetik.
- Pemilik melaporkan kuota Worker harian melampaui 100.000; billing tidak dapat diverifikasi karena scope API terbatas. Tidak ada perubahan paket. Hindari request produksi hingga 27 Des 2026 07.00 WIB dan periksa kuota terlebih dahulu. Jangan mengaitkan masalah dengan internet pemilik tanpa bukti.
- Koneksi GitHub dan Cloudflare pada ChatGPT pernah putus/normal kembali; akses Codex perlu diverifikasi sendiri.

## Pekerjaan terbuka
1. Verifikasi build Pages untuk main terbaru melalui metadata deployment jika akses tersedia, tanpa mengetes endpoint aplikasi.
2. Buat tes regresi autentikasi yang dapat dijalankan ulang (mock atau D1 lokal), terutama reset satu kali, race reset/normal login, expiry, perubahan password, sesi lama dan pembatasan API. Audit tambahan untuk reset setelah rotasi secret, perilaku refresh/expired pada UI dan kemungkinan race dengan perubahan sandi normal.
3. Audit tema pusat hingga seluruh halaman layar, termasuk panel.js CSS template, utilitas Tailwind, dan hard-coded warna/jenis font di web, esurat, bmd. Jangan menyentuh warna semantik atau print. Periksa dampak CSS bersama pada hasil cetak BMD dan Surat; bandingkan sebelum/sesudah.
4. Audit invocation Worker: polling, fokus/visibility, gambar media, kalender fallback dan penjaga-erapor; bedakan invocation dari D1. Cari bukti analytics jika akses read-only tersedia. Jangan menyimpulkan penyebab kuota tanpa metrik.
5. Uji login nyata setelah batas kuota aman: admin, Surat, BMD, perpindahan aplikasi dua arah, logout, kedaluwarsa dan error jaringan. Reset admin nyata memerlukan persetujuan pemilik karena mencabut sesi dan mengubah sandi.
6. Audit fungsi seluruh halaman dan print, bukan hanya sintaks. Kalender ditunda sampai kondisi memungkinkan; jangan menyimpulkan penyebab koneksi sebelum memeriksa.
7. Perbarui catatan dan checklist ROADMAP setelah tiap kelompok kerja.

## Portal publik — ef7c5c7
- Slider menunggu DOMContentLoaded dan memberi label lanjut saat gerak dikurangi. Kalender memakai GET yang didukung Worker, tanpa POST otomatis setelah gagal. Cache per tab 3 menit untuk kalender dan 5 menit untuk slider.
- Node 22, 5 tes lulus. Chromium lokal dengan API tiruan pada 1366, 768 dan 390 px berhasil menavigasi foto dengan klik dan Enter. Tiga pemuatan beranda dalam satu tab menghasilkan masing-masing satu permintaan aplikasi, pengumuman, slider dan kalender. Ini simulasi, bukan metrik kuota.
- Belum deploy. Metadata Cloudflare tidak tersedia. Lanjutkan pemeriksaan tema dan sumber permintaan lain.

## Tema layar — 006464a
- Warna dan font beranda, avatar, tombol simpan profil, pemilih aplikasi dan navigasi bulan mengikuti token pusat. Referensi panel v23, pemuat Surat v26. Aturan cetak dan status tidak diubah.
- Chromium lokal pada beranda menunjukkan merah dan Inter, kemudian biru dan monospace dengan CSS sementara pada 390 px, lalu kembali ke nilai awal. Navigasi slider lulus pada tiga lebar. Sintaks panel dan pemuat Surat lulus. Panel setelah login dan cetak belum diuji visual.
- Belum deploy. Lanjutkan otomatisasi pemeriksaan lokal dan audit sinkronisasi.

## Regresi offline dan berita — 58227d0
- Koreksi pengukuran awal beranda. Permintaan berita tertunda 1 detik sempat terlewat. Kini GET berita memakai cache 60 detik dengan kunci terpisah untuk tiga artikel terbaru dan daftar lengkap. Chromium menunggu artikel tampil pada tiap lebar. Tiga pemuatan satu tab menghasilkan 5 permintaan API tiruan total, masing-masing satu untuk aplikasi, pengumuman, kalender, slider dan berita. Tema sementara dan pemulihannya lulus pada ketiga lebar.
- Sinkron BMD membatasi baca biasa 60 detik, termasuk pemicu fokus dan tab terlihat. Saat online kembali bisa memaksa sinkron. Penjaga e-Rapor membaca D1 sekali per permintaan yang mencapai handler, sebelum meneruskan ke asal bila buka. Tidak ada kesimpulan kuota produksi.
- Node 22 memeriksa 33 skrip. 17 tes lulus (6 publik, 3 BMD, 8 e-Rapor). Build CSS lulus dengan peringatan basis data Browserslist lama. Lihat tests/README.md. Workflow PR diperbarui, belum dijalankan di GitHub. Chromium dijalankan terpisah.
- Belum deploy atau mengakses aplikasi produksi. Berikutnya verifikasi integrasi dan cetak lokal, lalu metadata deployment dan kuota saat tersedia.

## Surat dan cetak BMD — 177e096
- CSS Tailwind yang dirujuk Surat belum ada di checkout. Hasil build 3.4.17 disertakan dengan URL v1. Build ulang identik. Chromium memuat aturan CSS, kolom identitas menerima fokus dan tingginya 48 px pada lebar 1366, 768 dan 390 px.
- PDF KIR satu barang dan dua stiker dengan data tiruan memuat nama barang. Raster 96 dpi identik dengan 8698e06. Pemeriksaan 33 skrip dan 17 tes Node lulus. Panduan di tests/README.md.
- Belum deploy. Lanjutkan pengujian dokumen Surat, KIB dan kasus banyak halaman. Login dan Turnstile produksi tidak diuji.

## Cetak banyak halaman — 48b3f45
- Chromium lokal menghasilkan PDF KIR dan stiker lebih dari satu halaman untuk 60 barang. Semua nama unik muncul tepat sekali per dokumen. Raster seluruh halaman cocok dengan 8698e06. Uji satu barang, tampilan Surat, beranda, 33 skrip dan 17 tes Node juga lulus.
- Cabang codex/portal-offline tersimpan di GitHub. Belum ada verifikasi deployment. Berikutnya periksa status PR dan kuota Cloudflare sebelum uji produksi, lanjutkan uji KIB dan dokumen Surat lokal.

## Ekspor KIB — c17f64c
- Acuan main 8115af7 (PR #3) terkonfirmasi berhasil untuk ketiga Pages dan build CSS lewat GitHub. Sebelum perbaikan, memilih Semester 1 lalu mengganti periode ketika ekspor berjalan menghasilkan nama berkas setahun penuh.
- Ekspor kini memakai periode, barang, identitas SKPD dan template saat klik. Chromium dengan JSZip 3.10.1 dan template asli menghasilkan tiga berkas. openpyxl memeriksa KIB B dan E untuk semester 1, semester 2 dan setahun, termasuk jumlah, harga, nilai, tanggal KIB B dan nama penandatangan tiruan. Pesan periode kosong dan 191 baris KIB B lulus.
- 33 skrip, 17 tes Node, layar awal Surat serta perbandingan KIR dan stiker lulus. Deployment revisi ini menunggu PR. Lanjutkan pengujian dokumen Surat. Tidak ada akses aplikasi produksi.

## Agenda, arsip dan penerbitan Surat — a7d1f5f
- PR #4 di main 27e7409 terkonfirmasi berhasil pada ketiga Pages melalui GitHub. Surat v13 mencari isi data tanpa nama kolom, URL dan metadata teknis. Pencarian tanpa hasil dibedakan dari daftar kosong.
- Hasil lama dibersihkan ketika penerbitan dimulai. Respons tidak lengkap meminta pemeriksaan agenda. Timer sukses lama tidak lagi menyembunyikan pesan gagal.
- Chromium lokal lulus 7 pencarian dan 3 respons undangan tiruan, pemeriksaan layar awal Surat dan cetak BMD. Sebanyak 33 skrip dan 17 tes Node lulus. Build ulang CSS identik. Belum deploy pada tahap ini. Verifikasi dokumen asli dan cetak Surat masih menunggu integrasi. Tidak mengakses Worker produksi.

## Regresi lengkap lokal — b676cde
- Pada main 8c038dd (PR #5), GitHub melaporkan ketiga Pages sukses. Tidak ada perubahan kode aplikasi pada kelompok ini.
- Node 22.24.0, 33 skrip dan 17 tes lulus tanpa dilewati. Build CSS portal dan Surat lulus, CSS Surat identik. Peringatan data Browserslist lama. Skrip validasi sintaks Worker dan Belutmetik juga lulus.
- Chromium lokal lulus untuk beranda dan layar awal Surat pada tiga lebar, 7 pencarian, 3 respons penerbitan tiruan, KIR dan stiker termasuk 60 barang, serta ekspor KIB tiga periode.
- Pada 26 Desember 2026 batas waktu produksi belum berlalu. Belum ada akses metrik kuota Worker. Periksa kuota mulai 27 Desember 2026 pukul 07.00 WIB sebelum pengujian nyata. Google Docs dan PDF Surat asli belum diuji.

## Uji langsung oleh pemilik
Pemilik mengonfirmasi bahwa login dan pindah antar aplikasi berhasil pada alur yang dicoba. Pasangan aplikasi dan arah perpindahan belum dirinci. Hasil ini belum mencakup logout, sesi kedaluwarsa atau gangguan jaringan. Tidak ada perubahan kode atau pengujian produksi tambahan oleh Codex.

## Penyimpanan Surat — 5c89961
- Simulasi 1 Januari 2027 pukul 00.15 WIB sebelumnya menampilkan 31 Desember 2026. Tanggal awal dan sesudah simpan kini memakai Asia/Pontianak. Tahun arsip mengikuti tanggal sekolah.
- Enam simulasi Chromium untuk surat masuk dan arsip lulus. Pengiriman berulang hanya memicu satu permintaan selama proses. Respons gagal dan konfirmasi tanpa nomor mempertahankan isian. Konfirmasi lengkap mengosongkan isian dan menyegarkan daftar.
- Pengujian memakai API tiruan. Belum deploy pada tahap ini. Berikutnya uji antrean BMD.

## Antrean BMD — 8b45274
- Dua kasus gagal sebelum perbaikan. Permintaan susulan saat proses simpan berlangsung tertunda sampai siklus berikutnya dan respons dengan revisi sama dianggap tersimpan. Kini antrean menunggu kenaikan satu revisi sesuai kontrak Worker sebelum mengirim susulan.
- Lima tes penyimpanan BMD lulus, termasuk konflik, kegagalan koneksi dan revisi kosong. Seluruh tests/semua.sh lulus dengan 22 tes Node, build CSS, simulasi Chromium, PDF dan Excel. Data Browserslist lama menghasilkan peringatan.
- Belum deploy pada tahap ini. Uji dengan D1 produksi tidak dilakukan. Berikutnya lengkapi panduan operator.

## Panduan operator — 5fcb56b
- PANDUAN.md mencakup akses pegawai, rujukan pemulihan admin, pengecekan Surat, cadangan dan konflik BMD, tema serta rollback. Nama tombol dicocokkan dengan antarmuka. Tidak dilakukan pemulihan atau rollback nyata.
- Periksa hasil PR dan metadata Pages setelah penggabungan. Pengujian Google Docs dan PDF Surat asli, kuota Worker serta integrasi produksi masih terpisah.

## Kalender dan pengumuman — da13aee
- Beranda dan kalender mengikuti tanggal Asia/Pontianak. Tombol Hari Ini memperbarui tanggal. Kalender membedakan pemuatan, kegagalan dan agenda kosong. Navigasi bulan mempertahankan pesan gagal sampai pengguna mencoba lagi.
- Pengumuman memakai tanggal WIB, menerima tautan ID numerik dan tidak menggunakan cache hari sebelumnya pada permintaan setelah tengah malam.
- Simulasi Chromium 390 px di UTC dan UTC+14 lulus untuk agenda lintas tahun, kegagalan jaringan, pemulihan manual, bulan kosong, batas dan navigasi pengumuman. Masing-masing dua permintaan kalender termasuk satu kegagalan dan satu permintaan pengumuman. Seluruh tests/semua.sh lulus dengan 23 tes Node. Peringatan data Browserslist lama.
- Belum deploy pada tahap ini. Penyebab gangguan kalender produksi belum diketahui. Pemeriksaan produksi tetap menunggu waktu dan kuota sesuai AGENTS.md.

## Serah terima tambahan — 26 Desember 2026
Pemeriksaan GitHub main edb947f886c8c1efb1c1069dd5b0b60c39e7c169 menunjukkan PR #8 kalender WIB/pemulihan jaringan sudah merge; tidak ada PR terbuka saat pemeriksaan. Codex melaporkan 23 tes Node dan suite lokal lulus. Belum diverifikasi deployment terbaru maupun kuota/kalender produksi. Pemilik mengonfirmasi login dan perpindahan aplikasi pada alur yang dicoba. Roadmap diperluas: pembaruan Belutmetik, BOS, Mutu, Layanan/SKM, Transparansi, revisi dokumen resmi dan launching. Lihat tiga SPEC. Ini perubahan dokumentasi, bukan implementasi atau deployment. Dokumen sumber asli tetap privat; contoh Rapor Pendidikan belum tersedia.

## Profil dan format Rapor Pendidikan — 26 Desember 2026
Pemilik meminta ikon akun membuka menu Profil/Keluar, bukan modal langsung. panel.js diubah bersama referensi cache pada tiga aplikasi. Handler logout asli dipertahankan, pemilih aplikasi dan autentikasi server tidak diubah. Validasi sintaks lokal; uji browser/deployment belum dikonfirmasi. XLSX Rapor-PBD 2026 asli diperiksa secara privat; SPEC-MUTU.md kini memuat enam sheet, mapping kolom A–J, indikator utama, pengecualian dan aturan tren. Tidak ada data nilai asli atau file asli dimasukkan ke repository. Codex belum mengirim commit baru sejak ab5635e menurut pemeriksaan GitHub.

## Fondasi ekosistem — pengerjaan ChatGPT 26 Desember 2026
- Branch `codex/fondasi-ekosistem` dibuat dari main `8aa148a`. Commit `b02edd5` memperluas scope Worker dan migrasi kolom izin BOS, Mutu, Layanan dengan default 0. Commit `d0c3b77` memperbaiki tujuan perpindahan pada panel bersama. Belutmetik sudah membaca checkbox izin dinamis dari respons server.
- Commit `3cccdb3` menambah tes registry scope dan allowlist URL. Tes belum dieksekusi; belum ada bukti regresi login, D1, perpindahan, browser atau CI lulus. Jangan merge sebelum pengujian.
- Berikutnya periksa kompatibilitas payload admin lama, pencabutan izin dan kode pindah, race login, migrasi D1, UI sidebar, cache-busting panel lintas aplikasi. Jangan daftarkan aplikasi baru sebagai publik sebelum tujuan siap. Lanjutkan parser dan ringkasan sesuai SPEC.
- Tidak ada deployment, perubahan D1 produksi atau request endpoint produksi. Main belum berubah oleh batch ini.

## 26 Desember 2026 — handoff baseline arsitektur dan keamanan
Branch codex/fondasi-ekosistem, draft PR #9. Main dan produksi tidak diubah dalam batch ChatGPT ini. Tidak ada deployment Cloudflare/D1/R2. Status adalah bukti branch, bukan klaim produksi.
- Fondasi scope BOS/Mutu/Layanan, kompatibilitas izin akun, kelompok menu Belutmetik lama: b02edd5, d0c3b77, 3cccdb3, d78976b, 0a3020a.
- Mutu parser matriks dan fixture: ea2ab28, 6835127. BOS validator BKU/identitas/kas opsional dan revisi sumber realisasi: bfb2824, ee43e57, 2ea4f46, c9e5697, 49b7a99, 4b298e3, d50d860, 0bd5f29, 6148356, deb771e, 18fcae4, ed38fcb. Parser PDF/XLSX penuh, UI, RKAS tests dan publikasi belum selesai; dokumen asli tidak di-commit.
- Surat: rename direktori/CSS dan pengujian (00bcca4); alias scope surat dan protokol sesi esurat (f9df787); isolasi sesi dan fixture SQLite (a649b7a, bc96a26), CI #26 sukses. Perlindungan konflik edit/hapus/scan (00a9569), tes (9d50124), CI #29 sukses; cache 6be2bc4. Draf konflik, audit, nomor agenda/idempotensi, file eksternal yatim, uji browser/integrasi belum selesai. Root Pages lama harus diselaraskan sebelum merge/deploy.
- BMD: revisi atomik/antrean/cadangan sudah ada; tes tambahan cb560a1. Belutmetik: conditional write akun/hak akses f3ab3dd; tes regresi dan CI terbaru belum dikonfirmasi. Perlu audit daftar aplikasi, personel, Dapodik, konten, settings, auth race dan Worker global db/env.
- Baseline baru disepakati sementara: Belutmetik aplikasi/domain tersendiri, hanya Super Admin; kepala sekolah tidak memiliki akun/akses Belutmetik; kepala sekolah dapat diberi akses enam aplikasi dengan akun pribadi. Super Admin pindah ke semua aplikasi dan kembali dengan identitas sendiri tanpa akun tambahan. Humas dan Pelayanan Publik terpisah; hak Tidak Ada/Pemantau/Pengelola; menu gabung Akun dan Hak Akses; log/keamanan sesi, notifikasi, evaluasi/tindak lanjut, backup/pemulihan, kesehatan sistem. Backend bersama; DASI independen. Tersimpan dalam ARCHITECTURE.md, SPEC-BELUTMETIK.md, SPEC-HUMAS.md, SPEC-KEAMANAN.md, SPEC-TRANSPARANSI.md dan pembaruan dokumen terkait. Belum ada implementasi baseline baru pada commit dokumentasi ini.
- Langkah berikut: cek CI dan regresi branch; implementasi fondasi izin tiga tingkat, Super Admin transfer dan audit; modularisasi aman; migrasi Belutmetik/Humas/Layanan; lanjutkan BOS/Mutu/Transparansi serta pengujian. Jangan menyentuh endpoint produksi sebelum 27 Des 07 WIB dan kuota terverifikasi. Jangan menambah biaya.

## Audit PR #9 — 2d81148
- Basis c809b13 terhadap main 8aa148a. GitHub syntax serta pratinjau portal dan BMD lulus. Pages Surat gagal, metadata tidak menyertakan penyebab. Periksa root dan perintah build di pengaturan sebelum migrasi. Alias direktori esurat ke surat untuk kompatibilitas sementara, tanpa menduplikasi implementasi. Dukungan symlink pada Pages belum terverifikasi.
- Suite awal 41 tes Node lulus, tes simpan gagal karena direktori lama. Setelah koreksi enam simulasi simpan, pemeriksaan sintaks dan perbandingan index kedua path lulus. Tidak ada perubahan main atau konfigurasi produksi. Lanjutkan izin dan audit.

## PR 9 • Izin dan sesi (4c3363b)
D1 lokal dan Turnstile simulasi. 45 uji Node lulus. Suite lokal meliputi CSS, portal, kalender, simpan, tiga lebar layar, KIR dan stiker identik dengan 8698e06 serta tiga ekspor KIB. Uji perpindahan enam aplikasi di API. Belum menguji perpindahan lintas domain nyata. Migrasi memerlukan ADMIN_USERNAME dan ADMIN_TOTP_SECRET serta domain terdaftar sebelum aktivasi. Tanpa keduanya alur baru Super Admin tertutup. Produksi tidak diakses.

## PR 9 • Transparansi (3cb0cf4)
47 uji Node lulus. Chromium lokal dengan CSS hasil build lulus pada 390/768/1024/1366, filter tahun dan pembeda nihil/belum tersedia. API menyimpan versi ringkasan per tahun/sumber dengan audit atomik. Draf tidak menimpa publikasi. Baru kontrak matriks Mutu dan objek BOS, belum pembacaan PDF utuh atau penyimpanan bukti. Sumber sementara BOS Reguler dan BOS Kinerja. Tanpa deployment.

## PR 9 • Pusat kendali (6bff4de)
node belutmetik/bangun.mjs menghasilkan dist/belutmetik. 48 tes Node dan navigasi delapan menu Chromium lokal lulus. Sesi dihitung tanpa membagikan token. Evaluasi per aplikasi memakai versi dan audit. Notifikasi berasal dari aduan diterima dan tindak lanjut. Pemulihan belum tersedia, status cadangan hanya memeriksa keberadaan entri BMD. Belum deploy.

## PR 9 • Panel operasional (41f1eaf)
Suite lokal lulus, 51 uji Node, 56 skrip, Chromium empat panel termasuk fixture XLSX enam sheet sintetis, CSS, portal, Surat, cetak dan tiga ekspor KIB. Bundle Worker esbuild lokal berhasil. Bangun dengan node operasional/bangun.mjs ditambah path JSZip 3.10.1, keluaran dist per aplikasi. Tambahan dependensi uji Python openpyxl. Humas tambah/edit konten dan slider, Layanan catatan tiga buku tamu dan tanggapan, rekap survei lama. Penyimpanan penerimaan aktual BOS privat terpisah, Mutu pratinjau dan publikasi terbatas. Operasi R2 nyata dan email belum diuji. Panel migrasi lama masih dipertahankan. Belum deploy.

## PR 9 • SKM (a9e4898)
53 uji Node lulus, Chromium lokal SKM nonaktif/aktif dan empat panel lulus, Turnstile simulasi. Survei baru terpisah dari survei lama. ID permintaan, jeda 10 menit per kode perangkat dan layanan. Semester dan tahun berbasis WIB, pembobotan sama, publikasi agregat semester selesai minimal 10 respons melalui Pengelola. SKM_MINIMUM hanya dapat menaikkan ambang. SKM_AKTIF tetap tidak diatur. Konfirmasi keberlakuan SK, pedoman resmi dan Turnstile diperlukan sebelum aktivasi. Belum deploy.

## PR 9 • Regresi integrasi (96057da)
54 tes Node, simulasi Chromium empat panel, Pemantau Surat/BMD dan alur Belutmetik ke BOS lalu kembali lulus. Diperbaiki navigasi fragmen dalam tab, pembaruan template BMD setelah Pemantau tampil dan pengambilan profil ganda. Pada 967dd62 syntax GitHub, pratinjau portal dan BMD lulus, Pages Surat masih gagal dengan symlink. Diganti salinan fisik esurat dari surat dengan uji kesamaan. Gunakan surat sebagai sumber tunggal dan salin ke esurat selama transisi. Tidak mengubah pengaturan Pages atau main.

## PR 9 • Impor BOS (b7d8da8)
Semua pemeriksaan GitHub dan Pages untuk 6e176f3 lulus. 55 uji Node lulus dan dua PDF sintetis dari ReportLab berhasil dibaca di Chromium dengan pdfjs-dist 5.4.624. Jalankan bash tests/semua.sh /path/jszip.min.js /path/pdfjs-dist/build untuk menyertakan PDF. Worker memvalidasi ulang tabel, menjaga cakupan dan menghitung versi RKAS. Format diterima terbatas pada teks dengan urutan Tahap I, Tahap II, Jumlah, total eksplisit dan penomoran lengkap. Belum diverifikasi pada PDF asli, tabel terpotong atau format alternatif. Tanpa deployment produksi.

## PR 9 • Surat dan BMD (2bbd235)
57 uji Node dan enam simulasi simpan lulus. BMD mengirim daftar hanya bila revisi berubah, penulisan barang memakai satu INSERT berbasis JSON. SQLite lokal berhasil menyimpan 3.000 entri sintetis, membaca ulang, menolak konflik dan memeriksa cadangan. Surat masuk dan arsip memakai ID permintaan, pemeriksaan nomor dan audit atomik dengan simulasi kegagalan audit. Unggahan eksternal masih terpisah dari transaksi D1. Belum mengukur batas ukuran D1 nyata atau mengakses produksi.

## PR 9 • Kontrol sesi dan cadangan (3f84cc6)
58 tes Node dan uji Chromium Belutmetik serta perpindahan lulus. Pencabutan dua sesi aplikasi per akun dan ekspor privat diuji. Data sintetis dipulihkan ke SQLite berbeda melalui Worker lokal, diverifikasi lalu dikembalikan ke kondisi awal. Tidak ada pemulihan produksi. Log dapat difilter dan dipaginasi. Panggilan profil berulang dikurangi.

## PR 9 • PBD dan IKM (751924e)
Suite lengkap beserta PDF lulus. 61 skrip diperiksa dan 59 tes Node lulus. Rekomendasi, RKJP dan lembar ARKAS dapat ditelusuri di perangkat, baris contoh dilewati, marker privat tidak ikut simpan. NPSN bila tercantum dicek lokal. Tindak lanjut IKM privat berversi, cetak dan CSV agregat. Belum uji dokumen asli maupun cetak fisik.

## PR 9 • Integrasi dan kesiapan uji penerimaan (cae3675)

Humas memperoleh ringkasan, dokumentasi dari media yang ada, daftar terbatas untuk Pemantau, dan hapus dengan konfirmasi, versi, arsip dan audit dalam satu transaksi. Transparansi menyertakan agregat SKM yang layak. Riwayat 30 versi terakhir BOS dan Mutu mendukung pemulihan publikasi terdahulu tanpa menimpa data kerja. ETag diperiksa ulang saat portal dimuat, tanpa polling.

Suite lengkap dengan JSZip 3.10.1 dan pdfjs-dist 5.4.624 keluar dengan kode 0 pada Node 22.24.0. Sebanyak 62 skrip diperiksa dan 62 uji Node lulus. Uji browser mencakup panel, perpindahan, PDF/XLSX, SKM, Transparansi empat lebar, kalender dua zona waktu, simpan Surat, cetak dan ekspor KIB. Selektor uji IKM semula mengasumsikan urutan kartu, telah diganti dengan periode semester dan diuji ulang. Bundle Worker esbuild dan git diff --check terhadap main 8aa148a lulus. Tidak mengakses endpoint produksi atau mengubah infrastruktur. Lihat ROADMAP.md untuk pengujian yang masih memerlukan dokumen privat, verifikasi kuota atau otorisasi.

## 26 Desember 2026 — perubahan kebijakan autentikasi setelah 2bdfc90
Pemilik menyepakati login Super Admin tanpa username yang diketik dan tanpa 2FA sampai diminta secara eksplisit; kata sandi aktif dan Turnstile tetap. Identitas Super Admin otomatis dan terverifikasi oleh server; pindah ke seluruh aplikasi dan kembali dengan konfirmasi kata sandi Super Admin serta Turnstile, tanpa akun pegawai tambahan. Login dan pindah pegawai tidak diubah. Dokumen aktif diperbarui; catatan pengujian sebelumnya tetap historis (termasuk prasyarat ADMIN_USERNAME/ADMIN_TOTP_SECRET pada implementasi lama), bukan kebijakan penerimaan baru. Kode PR #9 masih perlu disesuaikan oleh Codex dan diuji ulang. Tidak ada perubahan main, deployment, secret, sandi atau Cloudflare dalam batch dokumentasi ini.

## Penyesuaian autentikasi Super Admin — setelah 52f0569
Worker tidak lagi mensyaratkan username/TOTP untuk login dan perpindahan Super Admin. Sesi terpisah, verifikasi sandi, Turnstile, kode sekali pakai, scope dan revokasi dipertahankan; kunci pemulihan ditolak untuk perpindahan. Form sumber Belutmetik bersama hanya menampilkan kata sandi; identitas Super Admin ditampilkan otomatis. Fixture Node dan Chromium disesuaikan; tambahan tes replay, sandi salah, expiry dan sesi perangkat lain. Tabel faktor historis tidak dihapus dari database; tidak ada provisioning atau perubahan secret. Pengujian CI dan browser masih harus dikonfirmasi, tidak ada deployment.

## Sentralisasi tema panel — setelah 7e103d1
Temuan: Surat/BMD memakai CSS portal, lima panel build memakai salinan lokal; sidebar merah/aksen tetap di panel.js dan HTML Belutmetik. Token desain dipusatkan di web/tema-bersama.css, komponen di panel-ui.css; semua target panel memakai URL CSS pusat stabil, dengan fallback lokal untuk hasil build baru. Cache revalidasi melalui web/_headers. Warna/ukuran umum diarahkan ke token, format cetak dipisah. Salinan esurat/index.html disamakan dengan surat. Tes kontrak CSS ditambahkan; tes pusat yang masih mengharapkan OTP dikoreksi. Belum ada uji browser perubahan tema/cetak atau deployment. Desain awal merah dan Inter dipertahankan; perubahan nilai sidebar mengikuti warna gelap/pekat. Pengaturan tema saat ini melalui file sumber, bukan UI pengaturan. Tidak ada request produksi.

## Pengaturan tema global melalui Belutmetik — setelah 4948f9a
Ditambahkan editor Tampilan di Pengaturan (sumber panel migrasi dan build mandiri), pratinjau lokal portal/panel, pilihan warna/font/radius, konfirmasi, reset pratinjau, API admin berversi dengan sesi dan audit atomik, stylesheet publik whitelist CSS layar dengan cache 300 detik. Portal utama memakai token latar/aksen/radius pusat. Tema statis bawaan tetap fallback. Ini menambah satu permintaan Worker saat stylesheet tidak tercache, tanpa polling; kuota nyata belum diperiksa. Uji Node ditambahkan, fixture beranda disesuaikan. Belum uji browser/cetak atau deploy; tema produksi tidak diubah.

## Pemisahan tema Website dan Aplikasi — setelah b879628
Keputusan pemilik: dua konfigurasi independen, bukan satu tema global. Editor memilih cakupan, memuat/menyimpan versi dan preview/reset terpisah. Worker memvalidasi cakupan dan mengaudit objek website/aplikasi; satu respons CSS publik dengan selector root tidak tumpang tindih, tanpa request tambahan per tema. Tujuh aplikasi diberi penanda HTML termasuk Belutmetik lama dan Layanan publik; portal utama default Website. Tidak membaca versi global lama yang belum dirilis. CI #40 sebelumnya lulus; tes isolasi versi, reset, CSS dan penanda HTML ditambahkan, CI/browser/cetak untuk perubahan ini belum dikonfirmasi. Tidak ada deploy atau perubahan tema produksi.

## Konsistensi ikon sidebar — setelah dfa8e73
Temuan: ikon Surat/BMD sebelumnya sudah dikatalogkan, Belutmetik lama memiliki SVG inline, tetapi menu pusat baru dan panel operasional dinamis tidak memiliki ikon. Katalog diperluas dan pnIkonMenu diterapkan pada menu statis/dinamis; fungsi sejenis memakai alias yang sama. SVG 19 px stroke currentColor tanpa CDN. Tes katalog ditambah; browser dan CI perlu dikonfirmasi. Tidak ada deployment.

## Ketetapan mutu bahasa setelah konsistensi ikon
Pemilik meminta seluruh tulisan portal dan aplikasi mengikuti EYD dan KBBI, dengan target nol temuan bahasa sebelum rilis. Standar bahasa dan gerbang penerimaan dicatat di AGENTS.md, DESIGN.md dan ROADMAP.md. Audit menyeluruh dan koreksi kode belum dilakukan pada batch dokumentasi ini. Tidak ada perubahan produksi.

## Audit bahasa tahap awal — 26 Desember 2026 (WIB)
- CI commit fc686f7 dan 7d4ffc5 lulus (run 51965609281 dan 51967793497). Koreksi teks Mutu (598aa30), BMD (7d4ffc5; 21 penggantian), profil panel bersama (bb78018; 5 penggantian), serta hasil pindai Surat (3ee5dea, 179b094; 6 penggantian dan salinan sementara identik). Tidak mengubah kontrak data, autentikasi atau format dokumen resmi. CI setelah perubahan panel dan Surat belum diverifikasi.
- Pemeriksaan metadata Pages melalui API pengelolaan berhasil: proyek sdn05-surat memakai root esurat, build tailwind-esurat.css, domain utama surat.sdn05tekarang.sch.id dan branch produksi main. Pratinjau branch kerja serta deployment produksi terakhir berstatus sukses saat diperiksa. Nama repositori pada metadata integrasi berbeda dan perlu diverifikasi sebelum migrasi. Pemilik menetapkan Surat sebagai nama final dan mengizinkan merge rutin setelah gerbang rilis dipenuhi. Jangan hapus salinan kompatibilitas sebelum migrasi root/build dan pengujian berhasil.
- API pengelolaan Cloudflare boleh dipakai untuk pemeriksaan metadata hemat permintaan; berbeda dari invocation Worker dan operasi D1. Tetap hindari beban aplikasi produksi hingga kuota diverifikasi aman. Tidak ada perubahan paket, konfigurasi atau deployment manual pada tahap audit ini.
- Lanjutkan inventarisasi dan koreksi teks portal, Belutmetik, Humas, Layanan, BOS, pesan Worker, ekspor/cetak serta uji browser; selaraskan istilah nama pengguna dan versi cache panel. Audit belum selesai. PR tetap draft; tidak ada merge.

## Sentralisasi portal dan Visi/Misi — sampai 7e89cb1
- Audit bahasa: tambahan 28 penggantian di Belutmetik (e6b7a70), 5 di portal (b643d1e, 7579f17); total awal 66 penggantian logis termasuk Mutu/BMD/panel/Surat. Audit seluruh Worker, panel operasional, ekspor, cetak dan tinjauan manual belum selesai.
- Audit portal menemukan data statis web/data-sekolah.js, identitas/sarpras/kontak/sosmed belum dikelola penuh dari panel. Impor empat Excel Dapodik baru mengolah personel, siswa dan rombel; format kolom profil perlu diverifikasi. Enam halaman pelayanan lama perlu diselaraskan setelah pengganti teruji. Pemilik memutuskan kontak dan sosial media di Belutmetik, visi/misi di Kelola Mutu (078bbec, 7e4d3a5).
- Kode Visi/Misi: validasi whitelist dan teks biasa, versi/draf/publikasi/audit, endpoint khusus dengan sesi Mutu, pemisahan dari laporan tahunan (e560e73, ef0ae92), formulir dengan naskah awal yang sama, pratinjau, konfirmasi dan perlindungan isian, ikon bersama dan build (a067b08), konsumsi publik Beranda/Profil dengan cache 300 detik dan fallback (9575b5e). CI a067b08 run 51970369812 dan 9575b5e run 51970502588 lulus. Tes integrasi D1 terbaru 7e89cb1 ditambahkan, hasil belum dikonfirmasi. Perlu uji browser, revokasi saat transaksi, cache dan verifikasi naskah awal sebelum rilis.
- PR #9 masih draft; sebelum tes tambahan, 90 commit dan 118 berkas terdampak. Tidak ada merge, deployment manual, atau akses Worker/D1 produksi. Lanjutkan data induk/kontak/sosmed Belutmetik, audit bahasa, regresi dan verifikasi dokumen asli privat.

## Profil Sekolah dan penghematan permintaan portal
- Kontrak profil (bc50d9b), penyimpanan berversi dengan pemeriksaan sesi atomik (50e9b7a), router admin/publik (d36d113), tes integrasi (f7e5c87, CI 51971485020 lulus). Editor profil pada Belutmetik lama dan build migrasi (549d711 hingga a43ccf5), pratinjau dan konfirmasi, tanpa perubahan visi/misi.
- Endpoint data_portal (5c36053) menggabungkan dua data publik tanpa menyatukan kewenangan editor. Cache sesi dan deduplikasi (1b3e287), header/footer diperbarui tanpa mengganti navigasi (8272e2a), Beranda/Profil/Kontak (0fbe97a, CI 51972258719 lulus), Berita dan empat halaman utama lainnya memakai versi cache yang sama (b430c8e). Tes cache (3d91a00); hasil CI terbaru dan tes browser masih harus dikonfirmasi.
- Audit impor: pembaca sudah mengenal Profil SDN 05 TEKARANG, Sarana dan Prasarana, tetapi olahDapodik baru memanfaatkan PTK, rombel dan siswa. Pencarian pustaka belum menemukan Excel Profil asli; jangan menebak kolom. Profil manual, kontak/sosial, motto dan data manual tetap dapat dipelihara terpisah. Impor profil wajib pratinjau, verifikasi NPSN, perlindungan bidang manual, dan konfirmasi publikasi setelah format asli tersedia.
- Target: tidak ada polling, data awal tampil dahulu, cache lima menit, validasi tautan dan teks; audit ulang iframe sosial, peta, latensi personel, cache lintas halaman, serta privasi. Belum ada merge atau perubahan produksi.

## Penguatan sesi Mutu dan audit bahasa panel operasional
- Pemeriksaan sesi, role Mutu, status personel dan versi akun secara atomik saat publikasi visi/misi (fc3cc93, 2c9ea32); tes pencabutan tepat sebelum batch (619b71f). CI: [{"id":51972718509,"status":"completed","conclusion":"success"}].
- Audit bahasa tambahan 16 koreksi di 10 berkas Humas, BOS, Layanan, panel bersama dan pesan Worker (9140482 hingga 996a2d2). Label Tayangan Foto, Nama pengguna, Masuk, antarrekening, IKM per Semester, tanda baca dan validasi. Total tercatat 82 koreksi. Identifier, kontrak API/DB, data asli tetap. Uji CI terkini, browser, ekspor/cetak dan audit lanjutan masih diperlukan.
- Belum ada merge atau deployment produksi; akses Worker/D1 produksi tetap ditunda.

## Audit infrastruktur baca-saja — 26 Desember 2026
- CI 5679c58 run 51973180707 lulus (standar dan IKM tetap dapat diakses saat SKM ditutup). PANDUAN-CADANGAN.md dibuat pada 0e5c22e; cadangan penuh belum dilakukan.
- Metadata Cloudflare: tiga Pages sdn05tekarang (web), sdn05-surat (esurat), sdn05-bmd (bmd); produksi main dan preview codex/fondasi-ekosistem dilaporkan sukses, belum membuktikan commit terbaru atau fungsi produksi. Lima Pages target Belutmetik, Humas, BOS, Mutu, Layanan belum tercantum. Source metadata ketiganya owner arisandi91 repo sdn05tekarang.sch.id; verifikasi identitas repo sebelum perubahan. Pertahankan salinan esurat sampai root/build surat tervalidasi.
- Worker sdn05-api dan penjaga-erapor, D1 sdn05-db, R2 sdn05-media tersedia. Turnstile managed belum mencantumkan lima subdomain baru. Perlu konfigurasi hostname dan action serta pengujian sebelum rilis.
- GET subscriptions ditolak HTTP 403 (izin billing:read tidak tersedia). Paket aktual, tagihan dan sisa kuota belum dapat diverifikasi. Jangan upgrade, reconnect dengan izin tulis billing, membuat proyek, mengubah DNS/Turnstile, merge atau menjalankan endpoint produksi dalam sesi audit ini. Tidak ada mutasi Cloudflare. Pemeriksaan metadata bukan invocation aplikasi.


## Regresi browser CI — 3eb8b34
HEAD awal c757196; run 51973896659 job syntax sukses. Workflow Validate internal apps kini memiliki job browser terpisah dengan checkout riwayat penuh, Node 22, Python 3.12, Playwright Chromium, Poppler, openpyxl, ReportLab, Tailwind 3.4.17, JSZip 3.10.1 dan PDF.js 6.5.438 sesuai build rilis. Menjalankan tests/semua.sh dengan fixture sintetis dan intersepsi jaringan. Hasil job baru belum diverifikasi; perbaiki kegagalan berdasarkan log, jangan tandai gerbang browser lulus sebelum bukti tersedia. Tidak ada akses Worker produksi, perubahan Cloudflare atau merge.


## Perbaikan runner browser — dfab61b
Run 51974490092, job browser 160696635889, gagal saat pemasangan Chromium: ubuntu-latest telah menjadi Ubuntu 26.04, tidak didukung Playwright 1.56.0. Runner browser dipatok ubuntu-24.04; tidak mengubah assertion. Uji browser belum sempat berjalan pada run gagal; hasil run perbaikan belum terverifikasi. Tanpa akses produksi atau perubahan Cloudflare.


## Audit tanggal Humas — 65e93cb, 39bcdde
Tanggal berita default sebelumnya memakai waktu() berformat DD/MM/YYYY, berbeda dari kontrak tanggal ISO. Default kini YYYY-MM-DD dalam WIB dan tanggal masukan tidak sah ditolak. Regresi Node ditambah untuk tanggal default dan 30 Februari. Hasil tes commit baru belum diverifikasi. Run browser 51974603709 sebelumnya masih memasang dependensi. Audit Worker menunjukkan binding D1 dan header CORS dibentuk per permintaan; audit revokasi atomik pada mutasi redaksi dan transaksi eksternal masih diperlukan. Tidak ada akses produksi atau merge.


## Regresi browser aktual — e66a045, 9e4bdbf, 03b3b47
Run 51974603709 berhasil memasang Chromium dan menjalankan suite. Empat kegagalan: ekspektasi teks lama Mutu, Beranda, KIB; dan raster cetak BMD berbeda dari 8698e06. Tiga ekspektasi teks diselaraskan tanpa melemahkan assertion. PDF sintetis, pusat, perpindahan, SKM, Transparansi, kalender, Surat dan simpan berjalan tanpa kegagalan pada log tersebut; tiga ekspor KIB berhasil sebelum assertion kapasitas. Run 51974760897 job syntax sukses termasuk regresi Node dan build lima aplikasi. Raster cetak masih terbuka, jangan mengganti baseline atau mengabaikan perbedaan. Hasil koreksi terbaru belum diverifikasi. Tanpa produksi atau merge.


## Diagnosis raster cetak — e1ac302, f5afaa3
CSS acuan 8698e06 menerapkan latar tema pada body dengan !important di seluruh media; CSS baru membatasinya pada layar. Ini kandidat penyebab perbedaan raster, belum terbukti tunggal. Tes cetak kini menjalankan pembanding 1 dan 60 barang untuk KIR dan stiker sebelum melaporkan seluruh perbedaan; CI menyimpan PDF sintetis acuan/aktual saat gagal selama 3 hari. Baseline dan kesetaraan raster tetap dipertahankan. Tidak ada dokumen sekolah asli, perubahan format cetak atau produksi. Hasil CI dan pemeriksaan bukti masih diperlukan.


## Otorisasi atomik redaksi — f70fd07, bdcac9d
Mutasi tambah/ubah/hapus Humas dan Layanan kini menggunakan syarat sesi, scope, kedaluwarsa, versi akun, status personel dan izin Pengelola dalam SQL mutasi; sesi Super Admin diperiksa pada scope terkait. Tambah regresi pencabutan izin/sesi sebelum batch, tanpa mutasi atau audit sukses palsu. Hasil CI kode baru belum diverifikasi. R2 masih perlu audit objek yatim apabila unggahan berhasil tetapi transaksi ditolak. Run 51975102920: syntax lulus; raster berbeda pada KIR dan stiker untuk 1 dan 60 barang; artefak 17922890581 tersedia. Tidak ada akses produksi, merge atau deployment.


## Diagnosis final cetak BMD — 74343bd
Artefak 17922890581 diunduh dan diperiksa: seluruh pasangan PDF 1/60 barang KIR/stiker memiliki jumlah halaman, teks dan struktur/posisi teks serta seluruh objek gambar vektor selain latar identik. Latar acuan #f1f5f9, aktual putih. CSS cetak BMD dikembalikan ke warna acuan tetap, tanpa bergantung tema layar. Baseline dan assertion raster tidak diubah. CI 51975375704 job syntax sukses termasuk regresi otorisasi atomik redaksi; browser pada saat pemeriksaan masih berjalan. Verifikasi raster setelah 74343bd masih diperlukan; audit R2 belum selesai. Tidak ada akses produksi atau merge.


## Kompensasi unggahan R2 redaksi — 3818b8e, 27eb88a
Router redaksi melacak hanya objek baru pada permintaan tersebut dan menghapusnya jika hasil mutasi pasti ditolak. Pada exception/hasil commit tidak pasti, objek dipertahankan untuk mencegah tautan rusak; kegagalan pembersihan memberi peringatan umum. Regresi memakai R2 tiruan, mencakup sukses, pencabutan izin sebelum batch, dan exception setelah commit. Hasil tes baru belum diverifikasi. Jalur lama admin/personel dan rekonsiliasi objek yatim saat hasil tidak pasti masih terbuka. Run cetak 51975620615: syntax: success; browser: in_progress. Tidak ada panggilan produksi.


## Penguatan jalur media lama — 38b43b3, 4ddf0eb
Penyimpanan admin personel, slider, berita, kalender dan pengumuman kini memakai guard sesi dalam SQL mutasi serta audit dalam batch. Unggahan R2 baru dibersihkan hanya saat penolakan transaksi terkonfirmasi; exception tidak menghapus media karena commit mungkin terjadi. Regresi R2 tiruan mencakup penyimpanan sukses dan revokasi sebelum batch pada tiga jalur unggahan lama. Hasil tes baru belum diverifikasi. Run 51975620615 seluruh job sukses, termasuk kesetaraan raster BMD. Run 51975814682: syntax: success; browser: success. Konflik versi jalur admin lama dan rekonsiliasi objek yatim masih terbuka; tidak ada akses produksi.


## Rekonsiliasi R2 dan edit data terhapus — aac6cc6, 7a4ba4b, 75b3fb0
PANDUAN-CADANGAN memuat prosedur inventaris referensi aktif, draf, arsip, klasifikasi objek hilang dan kandidat yatim, cadangan dan persetujuan sebelum penghapusan. Belum dijalankan pada produksi. Jalur admin berita/pengumuman/kalender menolak edit ID yang sudah tidak ada, bukan membuat entri baru; tambah tes regresi. CI 51976097656 job syntax sukses, browser belum selesai saat diperiksa. Konflik versi antar pengguna pada jalur lama masih terbuka. Tidak ada panggilan produksi atau penghapusan objek asli.


## Konflik versi Belutmetik–Humas
Baseline cebbf50: CI 51976292448 lulus syntax dan browser termasuk cetak. Commit 9356ab1–3fb970a menyelaraskan digest baris D1 asli, versi yang ditangkap saat membuka formulir, guard sesi dan pembaruan/penghapusan bersyarat pada berita, pengumuman, kalender dan slider. Jalur admin_update untuk berita/pengumuman/kalender ditolak. Regresi lintas aplikasi ditambahkan pada 1a910c9, c549549 dan f760f0d. Hasil CI commit regresi terakhir masih perlu diverifikasi; audit arsip penghapusan dan konflik saat batch, serta browser draf lama masih terbuka. Tidak ada akses Worker produksi, merge atau perubahan Cloudflare.


## Bukti CI konflik dan regresi draf browser
CI 51978042681 lulus kedua job. CI 51978403667 pada 503276a selesai sukses, termasuk pengarsipan penghapusan, balapan transaksi dan kompensasi media R2 simulasi. Commit c17569c menambah skenario browser Humas yang mempertahankan judul, isi dan versi awal saat konflik; hasil CI baru belum diketahui. Regresi draf Belutmetik dan audit rilis masih terbuka. Tidak ada akses Worker produksi.


## Verifikasi CI browser dan metadata Cloudflare
CI 51979428934 pada 9e678a8 lulus job sintaks dan browser. Regresi draf konflik Humas dan Belutmetik terverifikasi melalui CI. Pemeriksaan baca-saja Cloudflare mengonfirmasi zona aktif Free Website, tiga proyek Pages lama, D1 sdn05-db, R2 sdn05-media, serta widget Turnstile yang belum mencakup lima aplikasi baru. Pemilik mengonfirmasi nama sumber Pages sdn05tekarang.sch.id adalah nama lama repositori sdn05tekarang; verifikasi keterkaitan deployment tetap diperlukan, tanpa mengubah sambungan sembarangan. API subscriptions menolak akses billing:read (403), sehingga kuota dan status tagihan aktual belum terverifikasi. Cadangan produksi belum terverifikasi. Tidak ada perubahan Cloudflare atau akses Worker produksi.


## Audit metadata deployment dan DNS
Pemeriksaan API pengelolaan baca-saja: Pages Website (root web), Surat (root esurat), BMD (root bmd) sukses pada commit produksi 8aa148a4bc5bfa50bbd5a93527e6e05ee0336ebb. Website dan Surat memakai Tailwind 3.4.17; BMD tanpa build. DNS lima aplikasi baru belum tersedia. Worker sdn05-api compatibility_date 2026-12-24, binding DB (D1), MEDIA (R2), GAS_URL/GAS_KEY, ADMIN_KEY/ADMIN_RESET_KEY, TURNSTILE_SECRET/TURNSTILE_SITEKEY terdaftar; tidak membaca nilai secret. Deployment aktif versi 15e68ee7-8661-4c75-9f56-4717aa5d3800 (100%), versi sebelumnya b85b4a24-d092-4add-aedb-0d57a4c2eaee sebagai kandidat rollback, belum diuji. Root Surat tetap esurat sampai migrasi terverifikasi. Tidak mengubah DNS, Worker, Pages, secret atau billing. Kuota dan cadangan produksi masih menjadi gerbang rilis.


## Infrastruktur baru dan build seragam
Atas izin pemilik dan konfirmasi kuota D1, migrasi aditif produksi melalui API D1 sukses 21/21 perintah; verifikasi pascamigrasi menemukan empat kolom izin default 0, enam tabel, empat indeks, tujuh trigger. Bookmark Time Travel sebelum migrasi tersedia; cadangan independen belum terverifikasi. Lima domain baru ditambahkan ke widget Turnstile Managed (10/10), tanpa rotasi secret. Lima proyek Pages GitHub baru berhasil dibuat dengan deployment otomatis dan preview dinonaktifkan, root repositori dan output dist/<aplikasi>. Custom domain serta CNAME proxied telah dibuat untuk kelimanya; validasi SSL/domain masih perlu dikonfirmasi. CI 51981987630 pada d0da0fa lulus sintaks dan browser, termasuk build delapan proyek Pages. Website, Surat, BMD masih menggunakan root lama di produksi; pindahkan konfigurasi hanya saat rilis main yang sesuai agar build dari main lama tidak gagal. Tidak ada perubahan Worker atau paket berbayar.


## Verifikasi infrastruktur dan kandidat Worker
CI 51983431239 pada bd5615f sukses termasuk regresi CORS, build delapan Pages dan paket Worker 16 modul lintas direktori. Kelima custom domain berstatus active untuk domain, validation dan verification; deployment otomatis masih nonaktif. Inventaris R2 pada 27 Desember 2026 sekitar 00.38 WIB menunjukkan 0 objek, 0 byte, tidak terpotong. Belum membuktikan semua referensi media lama valid. Bookmark D1 tersedia; ekspor penuh dan pemulihan independen belum dilakukan. Observabilitas mencatat 0 event pada rentang pemeriksaan, bukan bukti kuota permintaan Worker tersedia. Gerbang Worker tetap berlaku; tidak mengubah deployment atau biaya.
