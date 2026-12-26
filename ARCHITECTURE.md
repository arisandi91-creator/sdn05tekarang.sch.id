# Arsitektur ekosistem SDN 05 Tekarang
Baseline sementara disepakati pemilik, 26 Desember 2026. Ini target desain, bukan klaim implementasi atau deployment. Ketentuan ini menggantikan rancangan lama yang menempatkan Belutmetik di portal publik atau memberikan akses Belutmetik kepada kepala sekolah/pengawas. Detail domain, biaya, dan kesiapan produksi wajib diverifikasi sebelum migrasi.

## Topologi
| Produk | Direktori target | Domain target | Fungsi |
| --- | --- | --- | --- |
| Portal publik | web/ | sdn05tekarang.sch.id | Informasi, direktori Layanan Digital, Transparansi |
| Belutmetik | belutmetik/ | belutmetik.sdn05tekarang.sch.id | Pusat kendali eksklusif Super Admin |
| Kelola Humas | humas/ | humas.sdn05tekarang.sch.id | Berita, pengumuman, kalender, slider, dokumentasi |
| Pelayanan Publik | layanan/ | layanan.sdn05tekarang.sch.id | Area publik dan area petugas: layanan, tamu, pengaduan, SKM |
| Kelola Surat | surat/ | surat.sdn05tekarang.sch.id | Persuratan dan arsip |
| Kelola BMD | bmd/ | bmd.sdn05tekarang.sch.id | Inventaris dan aset |
| Kelola BOS | bos/ | bos.sdn05tekarang.sch.id | Anggaran, penerimaan, realisasi |
| Kelola Mutu | mutu/ | mutu.sdn05tekarang.sch.id | Rapor Pendidikan, PBD dan tindak lanjut |

Tujuh frontend aplikasi dan satu portal; satu backend Worker modular, D1, R2, integrasi Google yang sudah ada. Tidak menambah database/Worker per aplikasi tanpa alasan. DASI independen, tidak diintegrasikan. Proyek Pages terpisah merupakan target; konfigurasi root/build include-exclude harus mencegah build yang tidak diperlukan. Cek batas paket gratis dan konfigurasi nyata sebelum provisioning. Gunakan tema, logo, panel dan kontrak API bersama. Jangan deploy dari branch kerja.

## Identitas dan akses
- Belutmetik hanya untuk satu peran Super Admin yang ditetapkan pemilik. Tidak ada akses Belutmetik untuk kepala sekolah, pengawas, operator atau pegawai, termasuk melalui URL/API langsung. Tidak tersedia sebagai aplikasi yang dapat diberikan kepada pegawai. Tidak ada pendaftaran Super Admin publik, akun admin bersama atau akun admin kedua. Tetapkan prosedur pemulihan resmi dengan otorisasi pemilik.
- Pertahankan akun administrator yang ada; login dengan kata sandi kuat saja dan Turnstile; identitas internal tetap Super Admin ditentukan server, tanpa input username dan tanpa 2FA, tanpa memaksa membuat enam akun pegawai. Tidak mengganti secret/sandi aktif selama pengembangan. Akun pegawai pribadi tetap terpisah bila Super Admin menggunakannya untuk pekerjaan rutin.
- Enam aplikasi operasional memakai matriks izin per akun: Tidak Ada, Pemantau (baca/laporan saja sesuai kebijakan data), Pengelola (mutasi yang diizinkan per aplikasi). Kepala sekolah menggunakan akun pegawai sendiri; Super Admin dapat memberi akses seluruh enam aplikasi sebagai Pemantau atau Pengelola sesuai kewenangan. Tidak ada dasbor kepala sekolah tersendiri.
- Super Admin dapat berpindah dari Belutmetik ke seluruh enam aplikasi, antar aplikasi dan kembali ke Belutmetik dengan identitas Super Admin yang sama tanpa enam akun tambahan. Kewenangan lintas aplikasi diputuskan server, bukan checkbox pegawai; tampilkan konteks peran secara jelas. Kembali ke Belutmetik harus memverifikasi ulang kewenangan Super Admin dan kata sandi Super Admin dan Turnstile. Pegawai hanya dapat berpindah antar aplikasi berizin, tidak pernah ke Belutmetik.
- Kode pindah satu kali, pendek masa berlaku (standar sekarang 5 menit), terikat aktor/jenis identitas/scope asal dan tujuan; tidak membawa token/sandi dalam URL. Selesaikan penyimpanan sebelum pindah, hapus fragmen segera, konfirmasi akun, kata sandi dan Turnstile; jalur Super Admin perlu autentikasi ulang kata sandi Super Admin dan Turnstile, tanpa username yang diketik atau 2FA. Batalkan hanya sesi asal perangkat; jangan menghapus sesi perangkat lain. Tolak eskalasi pegawai ke admin dan penggunaan ulang kode. Jangan memperlakukan sesi aplikasi pegawai sebagai sesi administrator.
- Pemantau tidak boleh menulis walau memanggil API langsung. Otorisasi server tiap aksi, default deny, cek ulang izin dan versi ketika transaksi sensitif. Hak akses publik berbeda dari akses internal. Super Admin tidak menjadi pemberi persetujuan rutin publikasi; pengelola berizin tetap bertanggung jawab sesuai aturan aplikasi dan dokumen resmi.

## Tata kelola dan migrasi
Belutmetik memegang data induk, izin, konfigurasi, pemantauan, notifikasi, evaluasi/tindak lanjut, log aktivitas, keamanan/sesi, cadangan/pemulihan, kesehatan sistem. Pindahkan fitur operasional Humas dan Layanan dari panel lama dengan mempertahankan data dan fungsi. Portal publik mengonsumsi API publik ber-whitelist; jangan memublikasikan dokumen mentah atau data pribadi. Satu kontrak audit terpusat dan kontrol konflik/idempotensi lintas aplikasi.
Migrasi bertahap: pertahankan web/belutmetik.html sampai domain baru, autentikasi, tautan, izin, rollback dan pengujian telah terverifikasi; setelah itu alihkan URL lama dengan aman tanpa token. Jangan memperkenalkan panel admin paralel yang memiliki kewenangan sendiri. Audit CORS, CSP, Turnstile, cache, shared assets, noindex/sitemap, URL lama dan konfigurasi Pages. Jangan mengandalkan alamat tersembunyi sebagai pengamanan. Belutmetik tidak ditampilkan di navigasi publik atau menu pegawai; endpoint tetap harus menolak akses tidak sah.
Pisahkan modul Worker secara bertahap dengan kontrak dan pengujian regresi; hindari refactor besar tanpa tes. Simpan keputusan terbaru di spesifikasi terkait dan status nyata di PROGRESS.md.

## Kepemilikan data portal
Belutmetik memiliki data induk sekolah, legalitas, Dapodik, personel, sarana prasarana, alamat, kontak, koordinat dan akun media sosial. Kelola Mutu memiliki visi dan misi sekolah; kepala sekolah berizin Pengelola Mutu menerbitkan langsung. Humas memiliki konten berita, pengumuman, kalender dan dokumentasi. Pelayanan Publik memiliki standar dan jam pelayanan, buku tamu, pengaduan serta SKM. Portal membaca data publik tervalidasi dengan daftar bidang yang diizinkan, versi, cache dan fallback; bukan salinan yang diedit secara terpisah. Gunakan D1 dan Worker yang sudah ada, tanpa polling atau layanan baru. Pertahankan sumber statis selama migrasi sampai publikasi dan pengujian lulus.
