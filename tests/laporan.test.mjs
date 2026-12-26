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
test('pulihkan ringkasan yang pernah terbit tanpa menimpa data kerja', async (t) => {
  const { call, login } = await sekolah(t);
  const pin = await login('mutu');
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', '', '', '80%'],
  ];
  const b = {
    scope: 'mutu',
    pin,
    tahun: 2026,
    action: 'laporan_simpan',
    terbit: true,
    data: { konfirmasi: true, baris },
  };
  for (let i = 0; i < 3; i++) {
    baris[7][3] = 80 + i + '%';
    assert.equal(
      (await call({ ...b, permintaan: crypto.randomUUID(), versi: i, terbit: i !== 1 })).versi,
      i + 1,
    );
  }
  const x = { ...b, action: 'laporan_pulihkan', versi: 3, permintaan: crypto.randomUUID() };
  assert.equal((await call({ ...x, asal: 2 })).ok, false);
  assert.equal((await call({ ...x, asal: 1 })).versi, 4);
  assert.equal((await call('transparansi')).data[0].indikator[0].sekarang.nilai, 80);
  assert.equal((await call({ ...b, action: 'laporan_baca' })).ringkasan.indikator[0].sekarang.nilai, 82);
  assert.equal((await call({ ...b, action: 'laporan_riwayat' })).data[0].asal, 1);
});
import worker from '../worker/worker.js';
test('ETag publik berubah setelah terbit, tidak berubah saat simpan privat', async (t) => {
  const { env, login, call } = await sekolah(t);
  const get = (tag) =>
    worker.fetch(
      new Request('https://local.invalid/?action=transparansi', {
        headers: tag ? { 'If-None-Match': tag } : {},
      }),
      env,
    );
  const r = await get();
  const tag = r.headers.get('ETag');
  assert.ok(tag);
  assert.equal((await get(tag)).status, 304);
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', '', '', '0'],
  ];
  const b = {
    action: 'laporan_simpan',
    pin: await login('mutu'),
    scope: 'mutu',
    tahun: 2026,
    versi: 0,
    permintaan: crypto.randomUUID(),
    terbit: false,
    data: { baris, konfirmasi: true },
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await get(tag)).status, 304);
  assert.equal((await call({ ...b, versi: 1, permintaan: crypto.randomUUID(), terbit: true })).ok, true);
  const x = await get(tag);
  assert.equal(x.status, 200);
  assert.notEqual(x.headers.get('ETag'), tag);
});
