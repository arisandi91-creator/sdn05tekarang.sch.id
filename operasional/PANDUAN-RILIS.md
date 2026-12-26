# Rilis terkoordinasi SDN 05 Tekarang

Panduan operasional, bukan persetujuan atau bukti deployment. Ikuti AGENTS.md, SPEC-KEAMANAN.md dan PANDUAN-CADANGAN.md.

## Gerbang wajib
- HEAD kandidat dan CI final sukses; tinjau diff PR #9, audit fitur/keamanan/bahasa yang masih terbuka.
- Kuota Worker aktual aman; jangan mengakses endpoint produksi sebelum 27 Desember 2026 pukul 07.00 WIB. Tidak menaikkan paket.
- Pastikan titik pemulihan D1 masih berlaku, inventaris R2 terbaru dan dokumen Google asli tersedia. Sesuai keputusan pemilik 27 Desember 2026, cadangan independen dan uji pemulihan terpisah dijadwalkan setelah rilis; risiko residual tetap ada.
- Persetujuan rilis pemilik. Jangan menyimpan secret, token, dokumen sekolah atau dump SQL ke Git.

## Artefak kandidat
Jalankan `bash operasional/build-rilis.sh` dari checkout bersih pada commit kandidat. Delapan output Pages terpisah di dist/{web,belutmetik,humas,layanan,surat,bmd,bos,mutu}. Paket Worker di dist/worker, main_module dan seluruh bagian JavaScript mengikuti manifest.json. Periksa SHA-256, jangan unggah manifest atau paket Worker sebagai aset Pages. Jangan mengunggah hanya worker.js. Gunakan metode upload modul yang didukung Cloudflare; pertahankan nama binding dan secret yang aktif, compatibility date serta flags kecuali perubahan telah ditinjau. Jangan mengisi nilai secret dengan string kosong atau placeholder.

## Urutan perubahan
1. Catat deployment dan konfigurasi aktif dari API pengelolaan; periksa ulang apabila berbeda dari catatan sebelumnya.
2. Setelah gerbang terpenuhi, nonaktifkan deployment produksi otomatis dan preview ketiga Pages lama tanpa mengubah deployment yang sedang melayani. Lima Pages baru sudah nonaktif. Verifikasi pengaturan sebelum merge.
3. Merge kandidat yang telah lulus ke main tanpa force push. Verifikasi SHA main dan CI. Jangan memicu deployment dari revisi lama atau cabang yang berbeda.
4. Unggah versi Worker baru tanpa mengaktifkan traffic bila API mendukung version upload. Validasi metadata, nama modul, binding, secret tetap tersedia. Aktifkan versi kandidat hanya setelah gerbang terpenuhi; uji kompatibilitas endpoint lama secara terbatas. Hentikan bila gagal.
5. Alihkan root dan build tiga proyek Pages lama ke root repositori, perintah build bersama, output dist/web, dist/surat, dist/bmd. Pertahankan salinan esurat/ dalam Git.
6. Rilis delapan Pages dari SHA main yang sama secara terkontrol; jangan mengaktifkan otomatis dan sekaligus memicu deployment manual ganda. Dahulukan portal dan Belutmetik, lalu aplikasi lain. Periksa status build/deployment, custom domain, HTTPS, CSS fallback, login/pindah, izin, data dan cetak. Tidak membuat transaksi atau survei palsu di produksi.
7. Setelah penerimaan, aktifkan deployment produksi otomatis dari main dengan preview nonaktif untuk menghemat build. Catat konfigurasi dan deployment baru. Jangan hapus jalur lama sebelum pengganti terbukti bekerja.

## Titik rollback yang teridentifikasi
Snapshot metadata sebelum rilis, 27 Desember 2026 WIB. Verifikasi ulang sesaat sebelum perubahan.
| Komponen | Deployment aktif sebelumnya | Konfigurasi lama |
| --- | --- | --- |
| Worker sdn05-api | 91b21ddc-57d9-46ca-b2c1-faaafdfd9818, versi 15e68ee7-8661-4c75-9f56-4717aa5d3800 (100%) | Binding dan secret aktif dipertahankan |
| Website sdn05tekarang | 33c6e1fd-b50c-4940-b2ce-0a36dbf6f9ae | root web, Tailwind 3.4.17 output tailwind-portal.css |
| Surat sdn05-surat | db4782e7-ea91-4800-85d9-117d10424572 | root esurat, Tailwind 3.4.17 output tailwind-esurat.css |
| BMD sdn05-bmd | b72434cf-ee60-49e5-b7ac-156e617f4d5b | root bmd, tanpa build command |
Ketiga Pages lama pada commit 8aa148a4bc5bfa50bbd5a93527e6e05ee0336ebb, auto production aktif, preview all sebelum rilis. Lima Pages baru belum memiliki deployment sebelumnya. ID di atas adalah identitas deployment, bukan kredensial.

## Jika gagal
Hentikan batch dan deployment otomatis; jangan terus mengulang. Rollback frontend yang telah berubah ke deployment sebelumnya; pulihkan konfigurasi build bila perlu. Lima proyek baru tanpa versi lama tidak memiliki target rollback: jangan menghapus proyek/domain secara otomatis, hentikan rilis dan gunakan jalur lama yang masih tersedia. Rollback Worker ke versi aktif sebelumnya hanya setelah menilai kompatibilitas data terbaru. Skema aditif D1 tidak dibalik otomatis. Restore data membutuhkan persetujuan tersendiri dan rekonsiliasi perubahan sah. Verifikasi ulang hasil rollback; catat kendala aktual. Prosedur rollback ini belum diuji terhadap produksi.
