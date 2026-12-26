import test from 'node:test';
import assert from 'node:assert/strict';
import { rkasPdf, rincianPdf } from '../bos/ekstrak.mjs';
import { sekolah } from './d1.mjs';
const sumber = 'BOS Reguler';
const header = 'NPSN : 30100630\nNama Sekolah : SDN 05 Tekarang';
const plan = `KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) PER TAHAP
${header}
TAHUN ANGGARAN : 2026
Tahap : I DAN II
Total Penerimaan 1.000
Kode Uraian Tahap I Tahap II Jumlah
01 A 600 400 1.000
01.01 B 600 400 1.000
01.01.01 C 600 400 1.000
01.01.01 5.1.2 Contoh 600 400 1.000
Jumlah Belanja 600 400 1.000
Halaman 1 dari 1`;
const book = `BUKU PEMBANTU RINCIAN OBJEK BELANJA
Bulan Januari Tahun 2026
${header}
Anggaran Belanja : Rp 1.000
Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran
05-01-2026 B1 Privat 250 250 750
Total Realisasi 250
Halaman 1 dari 2`;
const akhir = 'Kepala Sekolah\nHalaman 2 dari 2';
test('PDF teks, penomoran, jumlah cetak, validasi ulang D1 dan batas publik', async (t) => {
  assert.throws(() => rincianPdf([book], sumber));
  assert.throws(() => rkasPdf([plan.replace('Tahap I Tahap II', 'Tahap II Tahap I')], sumber));
  assert.throws(() => rincianPdf([book.replace('Realisasi 250', 'Realisasi 999'), akhir], sumber));
  const doc = rincianPdf([book, akhir], sumber);
  assert.ok(!JSON.stringify(doc).includes('Privat'));
  const { call, login } = await sekolah(t);
  const b = {
    scope: 'bos',
    action: 'laporan_simpan',
    pin: await login('bos'),
    sumber,
    tahun: 2026,
    terbit: true,
    versi: 0,
    permintaan: crypto.randomUUID(),
    data: { rkas: rkasPdf([plan], sumber), bulanan: [doc], penerimaan: [] },
  };
  assert.equal((await call(b)).versi, 1);
  b.versi = 1;
  b.permintaan = crypto.randomUUID();
  doc.bulan = 2;
  doc.tanggal = '';
  doc.baris = [];
  doc.totalTercetak = 0;
  assert.equal((await call(b)).ok, false);
  b.data.bulanan.push(rincianPdf([book, akhir], sumber));
  assert.equal((await call(b)).versi, 2);
  const [r] = (await call('transparansi')).data;
  assert.equal(r.sisa, 750);
  assert.equal(r.versiRkas, 1);
  assert.equal(r.bulan[1].realisasi, 0);
  assert.equal(r.bulan[2].realisasi, null);
  assert.equal(r.sidik, undefined);
  assert.equal(r.penerimaan.total, null);
});
