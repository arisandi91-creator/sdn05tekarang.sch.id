# Instruksi kerja Codex — SDN 05 Tekarang

Baca PROGRESS.md, ROADMAP.md, DESIGN.md, ARCHITECTURE.md dan SPEC-KEAMANAN.md serta spesifikasi aplikasi terkait sebelum mengubah kode. Instruksi ini berlaku untuk seluruh repositori arisandi91/sdn05tekarang. Tujuan pemilik: menuntaskan proyek selama satu bulan masa langganan ChatGPT, dengan pekerjaan mandiri dan efisien.

## Cara kerja
- Mulai dari HEAD terbaru, periksa git status dan perubahan orang lain. Jangan menghapus atau menimpa pekerjaan yang tidak terkait.
- Kerjakan beberapa langkah terkait dalam satu sesi. Periksa, perbaiki, uji, dokumentasikan, dan lanjutkan ke tugas independen berikutnya tanpa meminta "OK" per tahap. Bila terhambat, catat alasan dan pindah ke pekerjaan yang aman.
- Ajukan pertanyaan hanya jika informasi penting tidak dapat ditemukan, tindakan memerlukan akses/keputusan pemilik, ada risiko kehilangan data, atau biaya baru. Jangan menunggu konfirmasi untuk perbaikan rutin yang sudah disepakati.
- Gunakan bahasa Indonesia yang ringkas untuk laporan. Bedakan kode selesai, uji simulasi, uji integrasi, deployment, dan uji produksi. Jangan menyatakan berhasil jika belum diverifikasi.
- Gunakan branch/PR Codex untuk pekerjaan baru, tinjau diff dan jalankan pengujian sebelum merge. Pemilik sebelumnya mengizinkan merge perbaikan rutin ke main, tetapi ikuti izin dan kontrol yang tersedia di Codex; jangan force push atau melewati proteksi. Jangan mengubah repositori DASI.
- Perbarui PROGRESS.md pada akhir setiap kelompok pekerjaan, sertakan commit, hasil tes, status deployment, kendala dan langkah berikutnya. Perbarui ROADMAP.md sesuai bukti.

## Batas keamanan dan biaya
- Pertahankan paket gratis Cloudflare. Jangan membeli layanan, menaikkan paket, menambah produk berbayar, mengubah billing, atau menjalankan beban produksi tanpa dasar yang jelas.
- Pada 26 Des 2026 pemilik melaporkan kuota Worker sudah habis. Jangan hit endpoint aplikasi produksi sampai 27 Des 2026 pukul 07.00 WIB dan kuota telah diperiksa; bila kuota masih terbatas, gunakan mock/offline dan lanjutkan tugas lain. Jangan berasumsi reset berhasil. Utamakan tes lokal, jangan polling berlebihan.
- Akses konektor Cloudflare pada ChatGPT lama belum tentu tersedia di Codex. Jangan mencari token di log, meminta secret dikirim dalam chat, atau menyimpan nilai secret ke git. Jika tidak punya akses deployment, siapkan diff/PR dan instruksi minimum untuk pemilik. Jangan mengubah database produksi untuk pengujian.
- Pertahankan data D1/R2, binding Worker, Turnstile, pembatasan percobaan login, hak akses pegawai dan format cetak resmi. Tidak ada reset admin publik tanpa verifikasi. Jangan membuat akun admin kedua atau jalur login bersama.
- Belutmetik target aplikasi tersendiri belutmetik/ dan subdomain belutmetik.sdn05tekarang.sch.id, eksklusif Super Admin; web/belutmetik.html dipertahankan selama migrasi. Jangan membuat panel admin paralel. Aplikasi operasional wajib akun pegawai pribadi atau sesi Super Admin yang terotorisasi, bukan kunci bersama. ADMIN_KEY tidak disentuh. ADMIN_RESET_KEY hanya mekanisme sekali pakai; nilai awal nonaktif. Jangan aktifkan pemulihan atau mengubah sandi admin nyata sebagai tes tanpa persetujuan.
- Sebelum deployment Worker, cek sumber aktif, konfigurasi/binding dan rencana rollback. Pages auto-deploy dari main; gabungkan perubahan terkait untuk mengurangi build. Worker tidak memiliki pipeline otomatis yang telah dikonfirmasi; jangan anggap commit GitHub sudah deploy Worker.

## Desain dan penerimaan
- Ikuti DESIGN.md. Seluruh portal, layanan, Belutmetik, Surat dan BMD memakai tema pusat web/tema-bersama.css. Warna awal merah, font Inter; pemilik ingin mudah mengubahnya dari satu tempat. Pertahankan logo, warna status/peringatan, dokumen dan stiker cetak. Jangan mengubah desain atau istilah tanpa alasan.
- Gunakan label singkat, alami, konsisten; nama platform cukup Facebook, Instagram, YouTube, pertahankan username sebenarnya. Jangan ulang identitas sekolah tanpa kebutuhan.
- Untuk perubahan JS/CSS: validasi sintaks, tes regresi relevan, versi cache-busting yang benar, dan uji layar HP/desktop serta print jika dapat dilakukan. Uji autentikasi dengan data palsu dan database sementara. Jangan mengklaim seluruh halaman berfungsi hanya karena sintaks lulus.
- Pekerjaan selesai jika fungsi yang relevan teruji, tidak ada regresi yang diketahui, dokumentasi jelas, dan status produksi dicatat terpisah.

## Penugasan lanjutan 26 Desember 2026
Baca roadmap terbaru dan semua SPEC-*.md terkait. Humas, Layanan, Surat, BMD, BOS dan Mutu merupakan aplikasi operasional dengan izin Pemantau/Pengelola, bukan panel admin portal. Tidak ada integrasi DASI SPJ. Bendahara/kepala sekolah menyimpan dan menerbitkan ringkasan sendiri tanpa persetujuan Belutmetik. Petugas Layanan mengelola SKM; publik anonim dan agregat saja. Hapus survei lama hanya setelah tautan pengganti siap. Jangan unggah dokumen asli sekolah ke GitHub; gunakan fixture sintetis. Pertahankan semua perbaikan lama; audit dan uji sebelum merge. Prioritaskan fondasi izin dan Belutmetik, parser dan UI independen, integrasi Transparansi serta launching. Jika format Rapor Pendidikan atau akses cloud belum tersedia, catat blocker dan lanjutkan yang dapat dikerjakan. Jangan meminta OK tiap langkah.

## Akses bersamaan dan integritas data
- Akun pegawai pribadi; beberapa pegawai dapat memiliki izin aplikasi sama. Sesi antarperangkat independen; pindah aplikasi hanya membatalkan token asal. Perubahan sandi atau pencabutan akun/izin membatalkan akses terkait.
- Data yang dapat diedit bersama harus menggunakan optimistic concurrency control di server: versi/ETag yang dibaca klien, pembaruan bersyarat atomik berdasarkan versi, respons konflik HTTP 409 atau kode konflik terstruktur, dan draf lokal tetap tersedia. Jangan menggunakan last-write-wins tanpa keputusan eksplisit.
- Operasi nomor surat, mutasi aset, impor RKAS/Rapor, penerimaan BOS, publikasi dan perubahan status layanan wajib memiliki kendala unik/idempotensi yang sesuai lingkup operasi. Retry tidak boleh membuat transaksi ganda. Simpan perubahan, versi dan audit secara atomik; jangan mengandalkan cek sebelum tulis sebagai satu-satunya pelindung.
- Audit catat aktor terautentikasi, waktu, jenis perubahan dan referensi objek; jangan catat sandi/token atau dokumen privat di log publik. Jangan melakukan polling terus-menerus. Uji dua aktor dan dua perangkat, konflik versi, retry, kegagalan parsial, dan pencabutan izin menggunakan fixture lokal. Audit endpoint lama dan dokumentasikan kompatibilitas sebelum mengaktifkan perubahan di produksi.

## Baseline arsitektur 26 Desember 2026 (menggantikan rancangan lama)
- Ikuti ARCHITECTURE.md dan seluruh spesifikasi. Belutmetik eksklusif Super Admin, kepala sekolah/pengawas/pegawai tidak diberi akses termasuk melalui API langsung. Kepala sekolah memakai akun pribadi dan dapat diberi izin keenam aplikasi. Super Admin dapat pindah dari Belutmetik ke semua aplikasi dan kembali tanpa membuat akun tambahan, dengan autentikasi ulang yang aman. Jangan memperluas peran pegawai menjadi admin.
- Pisahkan Humas dan Pelayanan Publik dari Belutmetik, pertahankan seluruh data, endpoint publik dan fungsi lama sampai migrasi teruji. Kelola daftar aplikasi dan akun/hak akses dari Belutmetik; lima tambahan fitur: log/keamanan sesi, notifikasi, evaluasi/tindak lanjut, cadangan/pemulihan, kesehatan sistem.
- Rancangan target belum berarti fitur aktif. Prioritaskan dokumentasi, fondasi izin/audit, migrasi UI dan pengujian; batch pekerjaan independen. Jangan menambah layanan berbayar atau menyentuh produksi sebelum batas waktu, kuota, konfigurasi dan izin terpenuhi.

## Kebijakan autentikasi terbaru (menggantikan username/TOTP pada rancangan terdahulu)
Pemilik memutuskan Super Admin Belutmetik login dan pindah ke seluruh aplikasi/kembali menggunakan kata sandi yang ada serta Turnstile, tanpa username yang harus diketik dan tanpa 2FA. Identitas internal Super Admin ditentukan server, terpisah dari akun pegawai. Jangan mensyaratkan ADMIN_USERNAME/ADMIN_TOTP_SECRET atau mengaktifkan 2FA sampai pemilik secara eksplisit memintanya. Pertahankan autentikasi pegawai, keamanan server, audit, pemulihan admin, pembatasan login, scope, revokasi dan kode transfer sekali pakai. Sesuaikan kode dan pengujian yang terlanjur mensyaratkan username/TOTP. Jangan mengubah sandi/secret/konfigurasi produksi.

## Satu sumber CSS panel
Pemilik menghendaki pengaturan tema dan desain seluruh Belutmetik serta enam aplikasi dari satu sumber, web/tema-bersama.css dan aturan komponen web/panel-ui.css. Gunakan URL CSS pusat stabil dan fallback build dari sumber yang sama; tidak ada file tema per aplikasi yang diedit manual. Jangan hardcode warna identitas baru, bedakan warna status dan cetak. Perubahan desain pusat tidak memerlukan migrasi D1 atau Worker; jangan menambah request Worker untuk tema. Verifikasi seluruh panel dan format cetak sebelum deployment.

## Pengaturan tema melalui Belutmetik
Pemilik meminta tema website utama serta seluruh panel dapat diatur di Belutmetik. Gunakan satu konfigurasi global berversi, akses tulis hanya Super Admin, whitelist nilai (bukan CSS bebas), pratinjau lokal, konfirmasi dan audit. Pengecualian aturan tanpa request Worker untuk tema statis: konfigurasi dinamis membutuhkan stylesheet publik kecil dengan cache browser 300 detik, tanpa polling; tidak memuat data pribadi. Tema CSS bawaan tetap jika API gagal. Ukur kuota dan uji browser/cetak sebelum produksi. Jangan membuat konfigurasi per aplikasi.
