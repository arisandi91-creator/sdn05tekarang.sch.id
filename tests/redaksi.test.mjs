import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('Humas menyimpan dan mendeteksi konflik pada konten lama', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('humas');
  const b = {
    scope: 'humas',
    pin,
    action: 'operasi_simpan',
    tabel: 'berita',
    versi: '',
    data: { id: crypto.randomUUID(), judul: 'Judul', isi: 'Isi', status: 'Draf' },
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await call(b)).ok, false);
  const r = await call({ ...b, action: 'operasi_baca' });
  assert.equal(r.n, 1);
  assert.equal(r.rows[0].tanggal, new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
  assert.equal((await call({ ...b, data: { ...b.data, id: 'tanggal-tidak-valid', tanggal: '2026-02-30' } })).ok, false);
  b.versi = r.rows[0].versi;
  b.data.status = 'Terbit';
  assert.equal((await call(b)).ok, true);
  assert.equal((await call({ ...b, tabel: 'btk', action: 'operasi_baca' })).ok, false);
  sql.exec('UPDATE akun_pegawai SET humas=2');
  const [view] = (await call({ ...b, action: 'operasi_baca' })).rows;
  assert.equal(view.judul, 'Judul');
  assert.equal(view.isi, undefined);
  assert.equal(view.versi, undefined);
  assert.equal((await call(b)).ok, false);
});
test('Pelayanan Publik memperbarui tindak lanjut dan menghitung IKM lama', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('layanan');
  sql.exec(
    "INSERT INTO pengaduan(id,status) values('x','Diterima');INSERT INTO survei(tahun,u1,u2,u3,u4,u5,u6,u7,u8,u9) values('2026',4,4,4,4,4,4,4,4,4),('2026',1,1,1,1,1,1,1,1,0)",
  );
  const b = { scope: 'layanan', pin, action: 'operasi_baca', tabel: 'pengaduan' };
  const r = await call(b);
  const x = await call({
    ...b,
    action: 'operasi_simpan',
    versi: r.rows[0].versi,
    data: { id: 'x', tanggapan: 'Tinjau', status: 'Diproses' },
  });
  assert.equal(x.ok, true, x.error);
  assert.equal((await call(b)).rows[0].status, 'Diproses');
  const s = await call({ ...b, tabel: 'survei', tahun: 2026 });
  assert.equal(s.ikm.indeks, 100);
  assert.equal(s.dilewati, 1);
});
test('hapus Humas memeriksa versi, arsip atomik dan audit', async (t) => {
  const { call, login, sql } = await sekolah(t);
  const pin = await login('humas');
  sql.exec("INSERT INTO berita(id,judul,status) values('a','Uji','Terbit')");
  const b = { scope: 'humas', pin, action: 'operasi_baca', tabel: 'berita' };
  const {
    rows: [row],
  } = await call(b);
  const d = { ...b, action: 'operasi_hapus', data: { id: row.id }, versi: row.versi };
  assert.equal((await call(d)).ok, false);
  assert.equal((await call({ ...d, konfirmasi: true })).ok, true);
  assert.equal((await call({ ...d, konfirmasi: true })).ok, false);
  assert.equal((await call({ ...b, tabel: 'ringkasan' })).data.berita, 0);
  assert.equal(
    JSON.parse(sql.prepare("SELECT isi FROM versi_data WHERE scope='arsip_humas'").get().isi).judul,
    'Uji',
  );
});
