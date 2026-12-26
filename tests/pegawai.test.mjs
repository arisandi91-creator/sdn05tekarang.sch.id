import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';

test('enam aplikasi memakai akun pegawai dan profil bersama', async (t) => {
  const { call, login, scopes, sql } = await sekolah(t);
  let token = await login(scopes[0]);
  for (const [i, scope] of scopes.entries()) {
    const profile = await call({ action: 'akun_profil', scope, pin: token });
    assert.equal(profile.profil.aplikasi.length, 6);
    assert.match(profile.profil.aplikasi.find((x) => x.kode === 'layanan').url, /petugas.html$/);
    const tujuan = scopes[(i + 1) % scopes.length];
    const transfer = await call({ action: 'akun_pindah', scope, tujuan, pin: token });
    assert.equal(transfer.ok, true, transfer.error);
    const info = await call({ action: 'akun_pindah_info', scope: tujuan, kode: transfer.kode });
    assert.equal(info.nama, 'Uji');
    token = await login(tujuan, transfer.kode);
  }
  assert.equal(sql.prepare('SELECT count(*) n FROM akun_sesi').get().n, 1);
});

import { adminOrigin, permissions } from '../worker/kendali.mjs';
test('izin lama tetap berlaku dan Pemantau tidak menjadi Pengelola lewat checkbox lama', () => {
  assert.deepEqual(permissions({ surat: true }, { surat: 2, bmd: 1 }, ['surat', 'bmd', 'humas']), {
    surat: 2,
    bmd: 1,
    humas: 0,
  });
  assert.equal(permissions({ bos: 3 }, null, ['bos']), null);
});
test('Pemantau hanya membaca dan penyimpanan matriks memeriksa versi', async (t) => {
  const { sql, call, login, env, verify } = await sekolah(t);
  env.ADMIN_KEY = crypto.randomUUID();
  verify('sdn05', 'admin_login');
  const admin = await call({ action: 'admin_login', password: env.ADMIN_KEY, turnstile: 'uji' });
  assert.equal(admin.ok, true, admin.error);
  const password = admin.token;
  const list = () => call({ action: 'admin_akun_list', password });
  const before = (await list()).data[0];
  const pin = await login('bmd');
  const edit = {
    action: 'admin_akun_simpan',
    password,
    id: 'p',
    versiData: before.versiData,
    bmd: 2,
    surat: 2,
  };
  assert.equal((await call(edit)).ok, true);
  assert.equal((await call(edit)).kode, 'KONFLIK_VERSI');
  assert.equal((await call({ action: 'akun_profil', pin, scope: 'bmd' })).ok, false);
  const view = await login('bmd');
  assert.equal((await call({ action: 'akun_profil', pin: view, scope: 'bmd' })).profil.izin, 2);
  assert.equal((await call({ aksi: 'simpan', pin: view, barang: [], rev: 0 })).ok, false);
  assert.equal((await call({ action: 'admin_akun_list', password: view })).ok, false);
  assert.equal((await call({ action: 'akun_pindah', scope: 'bmd', tujuan: 'admin', pin: view })).ok, false);
  const surat = await login('surat');
  assert.equal((await call({ action: 'es_masuk', pin: surat })).ok, false);
  assert.equal(sql.prepare('SELECT humas FROM akun_pegawai').get().humas, 1);
});
test('Super Admin berpindah melalui verifikasi ulang tanpa memakai akun pegawai', async (t) => {
  const { env, sql, call, verify, scopes } = await sekolah(t);
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 2, 1) });
  env.ADMIN_KEY = crypto.randomUUID();
  const login = async (verifikasi) => {
    t.mock.timers.tick(30000);
    verify('belutmetik', 'admin_login');
    const result = await call(
      {
        action: 'admin_login',
        password: env.ADMIN_KEY,
        turnstile: 'uji',
        verifikasi,
      },
      adminOrigin,
    );
    assert.equal(result.ok, true, result.error);
    return result;
  };
  const other = (await login()).token;
  let scope = 'admin',
    pin = (await login()).token;
  assert.equal((await call({action:'akun_profil',scope:'admin',pin})).profil.aplikasi.length,7);
  const pegawai = await (async()=>{verify('bmd','bmd_login');return call({action:'bmd_login',username:'superadmin',pin:env.ADMIN_KEY,turnstile:'uji'});})();
  assert.equal(pegawai.ok,false);
  for (const tujuan of [...scopes, 'admin']) {
    const transfer = await call({ action: 'akun_pindah', scope, pin, tujuan });
    assert.equal(transfer.ok, true, transfer.error);
    assert.equal((await call({action:'akun_profil',scope,pin})).ok,false);
    verify('belutmetik','admin_login');
    const invalid = await call({action:'admin_login',password:'salah',turnstile:'uji',verifikasi:transfer.kode},adminOrigin);
    assert.equal(invalid.ok,false);
    const exchange = await login(transfer.kode);
    assert.equal((await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji',verifikasi:transfer.kode},adminOrigin)).ok,false);
    const request = { action: 'super_tukar', scope: tujuan, kode: exchange.kode };
    const origin = new URL(exchange.url).origin;
    const session = await call(request, origin);
    assert.equal(session.ok, true, session.error);
    assert.equal((await call(request, origin)).ok, false);
    scope = tujuan;
    pin = session.token;
    const profile = await call({ action: 'akun_profil', scope, pin });
    assert.equal(profile.profil.superAdmin, true);
    assert.equal((await call({ action: 'admin_log', password: pin })).ok, scope === 'admin');
  }
  assert.equal(sql.prepare('SELECT count(*) n FROM akun_pegawai').get().n, 1);
  assert.equal((await call({action:'akun_profil',scope:'admin',pin:other})).ok,true);
  const expired = await call({action:'akun_pindah',scope:'admin',pin,tujuan:'bos'});
  assert.equal(expired.ok,true);
  t.mock.timers.tick(300001);
  verify('belutmetik','admin_login');
  assert.equal((await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji',verifikasi:expired.kode},adminOrigin)).ok,false);
});
