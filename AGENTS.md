# Instruksi kerja Codex — SDN 05 Tekarang

Baca PROGRESS.md, ROADMAP.md dan DESIGN.md sebelum mengubah kode. Instruksi ini berlaku untuk seluruh repositori arisandi91/sdn05tekarang. Tujuan pemilik: menuntaskan proyek selama satu bulan masa langganan ChatGPT, dengan pekerjaan mandiri dan efisien.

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
- Admin Belutmetik tetap berada di web/belutmetik.html; jangan membuat halaman admin baru. Surat/BMD wajib akun pegawai, bukan kunci bersama. ADMIN_KEY tidak disentuh. ADMIN_RESET_KEY hanya mekanisme sekali pakai; nilai awal nonaktif. Jangan aktifkan pemulihan atau mengubah sandi admin nyata sebagai tes tanpa persetujuan.
- Sebelum deployment Worker, cek sumber aktif, konfigurasi/binding dan rencana rollback. Pages auto-deploy dari main; gabungkan perubahan terkait untuk mengurangi build. Worker tidak memiliki pipeline otomatis yang telah dikonfirmasi; jangan anggap commit GitHub sudah deploy Worker.

## Desain dan penerimaan
- Ikuti DESIGN.md. Seluruh portal, layanan, Belutmetik, Surat dan BMD memakai tema pusat web/tema-bersama.css. Warna awal merah, font Inter; pemilik ingin mudah mengubahnya dari satu tempat. Pertahankan logo, warna status/peringatan, dokumen dan stiker cetak. Jangan mengubah desain atau istilah tanpa alasan.
- Gunakan label singkat, alami, konsisten; nama platform cukup Facebook, Instagram, YouTube, pertahankan username sebenarnya. Jangan ulang identitas sekolah tanpa kebutuhan.
- Untuk perubahan JS/CSS: validasi sintaks, tes regresi relevan, versi cache-busting yang benar, dan uji layar HP/desktop serta print jika dapat dilakukan. Uji autentikasi dengan data palsu dan database sementara. Jangan mengklaim seluruh halaman berfungsi hanya karena sintaks lulus.
- Pekerjaan selesai jika fungsi yang relevan teruji, tidak ada regresi yang diketahui, dokumentasi jelas, dan status produksi dicatat terpisah.

## Penugasan lanjutan 26 Desember 2026
Baca bagian paket lanjutan ROADMAP.md dan ketiga SPEC-*.md. Aplikasi BOS, Mutu dan Layanan merupakan aplikasi tugas pegawai, bukan panel admin portal baru. Tidak ada integrasi DASI SPJ. Bendahara/kepala sekolah menyimpan dan menerbitkan ringkasan sendiri tanpa persetujuan Belutmetik. Petugas Layanan mengelola SKM; publik anonim dan agregat saja. Hapus survei lama hanya setelah tautan pengganti siap. Jangan unggah dokumen asli sekolah ke GitHub; gunakan fixture sintetis. Pertahankan semua perbaikan lama; audit dan uji sebelum merge. Prioritaskan fondasi izin dan Belutmetik, parser dan UI independen, integrasi Transparansi serta launching. Jika format Rapor Pendidikan atau akses cloud belum tersedia, catat blocker dan lanjutkan yang dapat dikerjakan. Jangan meminta OK tiap langkah.
