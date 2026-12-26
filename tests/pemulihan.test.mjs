import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('BMD ekspor privat, pulih ke DB terpisah, rollback dan cabut sesi akun', async (t) => {
  const { call, login, verify, env, sql } = await sekolah(t);
  env.ADMIN_KEY = crypto.randomUUID();
  verify('sdn05', 'admin_login');
  const { token: password } = await call({
    action: 'admin_login',
    password: env.ADMIN_KEY,
    turnstile: 'uji',
  });
  const pin = await login('bmd');
  const token = await login('humas');
  const barang = [{ nama: 'Contoh', aset: '1.3.5', j: 'E', harga: 2000 }];
  assert.equal((await call({ aksi: 'simpan', pin, barang, rev: 0, ttd: { tempat: 'Sekolah' } })).rev, 1);
  const exp = { action: 'admin_cadangan_bmd', password, konfirmasi: true };
  assert.equal((await call({ ...exp, password: pin })).ok, false);
  assert.equal((await call({ ...exp, konfirmasi: false })).ok, false);
  const { data } = await call(exp);
  assert.equal(data.format, 'sdn05-bmd-1');
  assert.equal(JSON.stringify(data).includes(pin), false);
  const sessions = await call({ action: 'admin_sesi', password });
  assert.equal(sessions.data[0].jumlah, 2);
  const revoke = { action: 'admin_cabut_sesi', password, id: 'p', konfirmasi: true };
  assert.equal((await call(revoke)).berubah, true);
  assert.equal((await call({ action: 'akun_profil', scope: 'humas', pin: token })).ok, false);
  assert.equal((await call({ action: 'akun_profil', scope: 'bmd', pin })).ok, false);
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='cabut_sesi'").get().n, 1);
  const target = await sekolah(t);
  const session = await target.login('bmd');
  const sebelum = [{ nama: 'Uji awal' }];
  const simpan = (rev, b, ttd) => target.call({ aksi: 'simpan', pin: session, rev, barang: b, ttd });
  const baca = () => target.call({ aksi: 'muat', pin: session });
  assert.equal((await simpan(0, sebelum)).rev, 1);
  assert.equal((await simpan(1, data.barang, data.ttd)).rev, 2);
  assert.deepEqual((await baca()).barang, barang);
  assert.equal((await baca()).ttd.tempat, 'Sekolah');
  assert.equal((await simpan(2, sebelum)).rev, 3);
  assert.deepEqual((await baca()).barang, sebelum);
});
