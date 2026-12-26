import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validasiVisiMisi } from '../mutu/visi-misi.mjs';
test('visi dan misi hanya mengeluarkan bidang publik yang diizinkan', () => {
  assert.deepEqual(validasiVisiMisi({ visi: '  Visi sekolah. ', misi: [' Misi pertama. '], internal: 'privat' }), { visi: 'Visi sekolah.', misi: ['Misi pertama.'] });
});
test('menolak data kosong, HTML, tipe salah, kontrol dan duplikat', () => {
  for (const data of [null, {}, { visi: '', misi: ['A'] }, { visi: '<script>', misi: ['A'] }, { visi: 'A', misi: [] }, { visi: 'A', misi: ['B', 'b'] }, { visi: 'A', misi: [42] }, { visi: 'A', misi: ['B\u0000'] }, { visi: 'A'.repeat(2001), misi: ['B'] }, { visi: 'A', misi: Array.from({length:21}, (_,i)=>String(i)) }]) assert.throws(() => validasiVisiMisi(data));
});

import { sekolah } from './d1.mjs';
import worker from '../worker/worker.js';
test('visi misi: izin, draf, publikasi, retry, konflik dan audit terpisah dari Rapor', async t => {
  const { call, login, sql, env } = await sekolah(t);
  const pin = await login('mutu'), lain = await login('humas');
  const b = { action: 'visi_misi_simpan', scope: 'mutu', pin, versi: 0, permintaan: crypto.randomUUID(), konfirmasi: true, terbit: true, data: { visi: 'Visi uji.', misi: ['Misi uji.'], privat: 'Jangan terbit' } };
  assert.equal((await call({...b, pin: lain})).ok, false);
  assert.equal((await call({...b, pin: ''})).ok, false);
  assert.equal((await call('visi_misi')).data, null);
  const pertama = await call(b);
  assert.equal(pertama.ok, true, pertama.error);
  assert.deepEqual(await call(b), pertama);
  assert.equal((await call({...b, permintaan: crypto.randomUUID()})).kode, 'KONFLIK_VERSI');
  assert.deepEqual((await call('visi_misi')).data, { visi: 'Visi uji.', misi: ['Misi uji.'] });
  assert.deepEqual((await call('transparansi')).data, []);
  const get = tag => worker.fetch(new Request('https://local.invalid/?action=visi_misi', { headers: tag ? { 'If-None-Match': tag } : {} }), env);
  const tag = (await get()).headers.get('ETag');
  assert.ok(tag);
  const draf = {...b, versi: 1, permintaan: crypto.randomUUID(), terbit: false, data: { visi: 'Draf baru.', misi: ['Misi baru.'] }};
  assert.equal((await call(draf)).versi, 2);
  assert.equal((await get(tag)).status, 304);
  assert.equal((await call({...b, action: 'visi_misi_baca'})).data.visi, 'Draf baru.');
  sql.exec('UPDATE akun_pegawai SET mutu=2');
  assert.equal((await call({...b, action: 'visi_misi_baca'})).ok, true);
  assert.equal((await call({...draf, versi: 2, permintaan: crypto.randomUUID(), terbit: true})).ok, false);
  sql.exec('UPDATE akun_pegawai SET mutu=1');
  assert.equal((await call({...draf, versi: 2, permintaan: crypto.randomUUID(), terbit: true})).versi, 3);
  assert.equal((await get(tag)).status, 200);
  assert.equal((await call('visi_misi')).data.visi, 'Draf baru.');
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi IN ('terbit_visi_misi','simpan_draf_visi_misi')").get().n, 3);
});

test('pencabutan izin atau sesi tepat sebelum transaksi menolak publikasi', async t => {
  const {call,login,sql,env}=await sekolah(t);
  const pin=await login('mutu');
  const b={action:'visi_misi_simpan',scope:'mutu',pin,versi:0,permintaan:crypto.randomUUID(),konfirmasi:true,terbit:true,data:{visi:'Visi uji',misi:['Misi uji']}};
  const batch=env.DB.batch.bind(env.DB);
  let revoke=true;
  env.DB.batch=async stmts=>{
    if(revoke){revoke=false;sql.exec('UPDATE akun_pegawai SET mutu=2');}
    return batch(stmts);
  };
  assert.equal((await call(b)).ok,false);
  assert.equal((await call('visi_misi')).versi,0);
  sql.exec('UPDATE akun_pegawai SET mutu=1');
  assert.equal((await call(b)).ok,true);
  env.DB.batch=async stmts=>{
    sql.exec("DELETE FROM akun_sesi WHERE scope='mutu'");
    return batch(stmts);
  };
  assert.equal((await call({...b,versi:1,permintaan:crypto.randomUUID()})).ok,false);
  assert.equal((await call('visi_misi')).versi,1);
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='terbit_visi_misi'").get().n,1);
});
