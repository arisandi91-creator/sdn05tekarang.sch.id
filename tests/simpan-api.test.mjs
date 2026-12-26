import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('surat masuk dan arsip diulang sesudah respons hilang, nomor unik dan audit atomik', async (t) => {
  const { call, login, sql } = await sekolah(t);
  const pin = await login('esurat');
  for (const action of ['es_masuk', 'es_arsip']) {
    const b = {
      action,
      pin,
      tahun: '2026',
      permintaan: crypto.randomUUID(),
      perihal: 'Contoh',
      judulDokumen: 'Contoh',
    };
    const x = await call(b);
    assert.equal(x.sukses, true, x.error);
    assert.deepEqual(await call(b), x);
    assert.equal((await call({ ...b, judulDokumen: 'Berubah' })).ok, false);
    const y = await call({ ...b, permintaan: crypto.randomUUID() });
    assert.notDeepEqual(y, x);
    assert.equal(sql.prepare('select count(*) n from audit_log where aksi=?').get(action).n, 2);
  }
  sql.exec("CREATE TRIGGER uji BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'uji'); END");
  await call({ action: 'es_masuk', pin });
  assert.equal(sql.prepare('select count(*) n from agenda_surat_masuk').get().n, 2);
});
test('BMD 3000 baris, baca revisi ringan, pengulangan dan cadangan', async (t) => {
  const { call, login, sql } = await sekolah(t);
  const pin = await login('bmd');
  const barang = Array.from({ length: 3000 }, (_, i) => ({
    nama: 'Buku ' + i,
    jumlah: i,
    harga: 1234,
    judul: 'Satu "dua"',
  }));
  const b = { aksi: 'simpan', rev: 0, pin, barang };
  assert.equal((await call(b)).rev, 1);
  assert.equal((await call(b)).rev, 1);
  assert.equal(sql.prepare("select count(*) n from audit_log where aksi='simpan'").get().n, 1);
  const ringan = await call({ aksi: 'muat', pin, revDikenal: 1 });
  assert.ok(ringan.tetap && !ringan.barang);
  assert.deepEqual((await call({ aksi: 'muat', pin })).barang, barang);
  assert.equal((await call({ ...b, rev: 1, barang: [barang[0]] })).rev, 2);
  assert.deepEqual(JSON.parse(sql.prepare("select v from setelan where k='bmd_cadangan'").get().v), barang);
});
