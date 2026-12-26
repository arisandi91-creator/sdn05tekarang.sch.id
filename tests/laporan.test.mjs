import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
import { penerimaanAktual } from '../worker/laporan.mjs';
test('penerimaan aktual terpisah, tanggal, duplikasi dan referensi privat', () => {
  const x = { tanggal: '2026-02-28', nominal: 2500, tahap: 1, referensi: 'privat' };
  assert.equal(penerimaanAktual([], 2026).total, null);
  assert.throws(() => penerimaanAktual([x, x], 2026));
  assert.throws(() => penerimaanAktual([{ ...x, tanggal: '2026-02-29' }], 2026));
  const r = penerimaanAktual([x, { ...x, nominal: 100 }], 2026);
  assert.equal(r.total, 2600);
  assert.equal(JSON.stringify(r).includes('privat'), false);
});
test('publikasi Mutu atomik, ulang, konflik, draf dan Pemantau', async (t) => {
  const { call, sql, login } = await sekolah(t);
  const pin = await login('mutu');
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', 'privat', 'privat', '80%', '', 'privat', '-'],
  ];
  const b = {
    pin,
    scope: 'mutu',
    action: 'laporan_simpan',
    data: { baris, konfirmasi: true },
    tahun: 2026,
    versi: 0,
    permintaan: 'permintaan-01',
    terbit: true,
  };
  const r = await call(b);
  assert.equal(r.ok, true, r.error);
  assert.deepEqual(await call(b), r);
  assert.equal((await call({ ...b, permintaan: 'permintaan-02' })).ok, false);
  assert.equal(sql.prepare("select count(*) n from audit_log where aksi='terbit'").get().n, 1);
  baris[7][3] = '85%';
  assert.equal((await call(b)).ok, false);
  Object.assign(b, { permintaan: 'permintaan-03', versi: 1, terbit: false });
  assert.equal((await call(b)).versi, 2);
  const pub = await call('transparansi');
  assert.equal(pub.data[0].indikator[0].sekarang.nilai, 80);
  assert.equal(JSON.stringify(pub).includes('privat'), false);
  sql.exec('update akun_pegawai set mutu=2');
  assert.equal((await call({ ...b, action: 'laporan_baca' })).versi, 2);
  assert.equal((await call({ ...b, versi: 2, permintaan: 'permintaan-04' })).ok, false);
});
test('penerimaan BOS bisa dicatat sebelum RKAS dan koreksi tidak menghapus riwayat', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('bos');
  const penerimaan = [{ tanggal: '2026-01-31', tahap: 1, nominal: 100 }];
  const b = {
    pin,
    scope: 'bos',
    action: 'laporan_simpan',
    tahun: 2026,
    sumber: 'BOS Reguler',
    permintaan: crypto.randomUUID(),
    terbit: false,
    versi: 0,
    data: { hanyaPenerimaan: true, penerimaan },
  };
  assert.equal((await call(b)).versi, 1);
  assert.equal((await call(b)).versi, 1);
  b.versi = 1;
  b.permintaan = crypto.randomUUID();
  penerimaan[0].nominal = 150;
  assert.equal((await call({ ...b, terbit: true })).ok, false);
  assert.equal((await call(b)).ringkasan.penerimaan.total, 150);
  assert.equal(sql.prepare('SELECT count(*) n FROM versi_data').get().n, 2);
  assert.deepEqual((await call('transparansi')).data, []);
});
