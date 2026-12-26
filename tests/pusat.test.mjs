import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('pusat eksklusif admin, sesi tanpa token, tindak lanjut berversi', async (t) => {
  const { call, login, verify, env } = await sekolah(t);
  const pegawai = await login('humas');
  assert.equal((await call({ action: 'admin_pusat', password: pegawai })).ok, false);
  env.ADMIN_KEY = crypto.randomUUID();
  verify('sdn05', 'admin_login');
  const { token: password } = await call({
    action: 'admin_login',
    password: env.ADMIN_KEY,
    turnstile: 'uji',
  });
  const baca = () => call({ action: 'admin_pusat', password });
  const x = await baca();
  assert.equal(x.ok, true, x.error);
  assert.equal(x.aplikasi.length, 6);
  assert.equal(x.aplikasi[0].sesi, 1);
  assert.equal(JSON.stringify(x).includes(pegawai), false);
  const b = {
    action: 'admin_evaluasi',
    password,
    scope: 'mutu',
    versi: 0,
    catatan: 'Periksa periode',
    selesai: false,
    permintaan: crypto.randomUUID(),
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await call(b)).ok, true);
  assert.equal((await call({ ...b, permintaan: crypto.randomUUID() })).ok, false);
  assert.equal((await baca()).aplikasi.at(-1).versi, 1);
});
