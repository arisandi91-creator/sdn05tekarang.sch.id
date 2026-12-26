import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
import { validasiProfil } from '../belutmetik/profil-sekolah.mjs';
import worker from '../worker/worker.js';
const contoh = {
  namaSekolah:'Sekolah Uji',subjudul:'Kabupaten Uji',lokasiSingkat:'Desa Uji',npsn:'12345678',
  jenjangStatus:'SD Negeri',nilaiAkreditasi:'B',skPendirian:'SK Uji',tahunBerdiri:'2000',
  infrastruktur:'Listrik PLN',alamat:'Jalan Uji',motto:'Belajar bersama.',koordinat:'1, 109',
  linkFacebook:'https://www.facebook.com/sekolahuji',handleFacebook:'@sekolahuji',
  linkInstagram:'',handleInstagram:'',linkYouTube:'',handleYouTube:'',
  sarpras:[{nama:'Ruang Kelas',jumlah:6,satuan:'Ruang'}]
};
test('profil publik memvalidasi bidang dan membuang data di luar kontrak',()=>{
  const data=validasiProfil({...contoh,visi:'Bukan kewenangan',internal:'Privat',linkMaps:'https://example.invalid'});
  assert.equal(data.visi,undefined); assert.equal(data.internal,undefined);
  assert.match(data.linkMaps,/^https:\/\/www\.google\.com\/maps\//);
  assert.equal(data.koordinat,'1, 109');
  for(const perubahan of [
    {npsn:'123'},{koordinat:'91, 0'},{alamat:'<script>'},
    {linkFacebook:'https://facebook.com.example.invalid/profil'},
    {linkFacebook:'http://facebook.com/profil'},
    {linkFacebook:'https://user@facebook.com/profil'},
    {handleFacebook:'bukan akun'},{sarpras:[{nama:'Ruang',jumlah:-1,satuan:'Ruang'}]},
    {sarpras:[contoh.sarpras[0],contoh.sarpras[0]]}
  ]) assert.throws(()=>validasiProfil({...contoh,...perubahan}));
});
test('profil sekolah: akses admin, publikasi, konflik, audit, cache dan sesi dicabut',async t=>{
  const {call,login,verify,env,sql}=await sekolah(t);
  const pegawai=await login('humas');
  const awal=await call('profil_sekolah'); assert.equal(awal.data,null);
  assert.equal((await call({action:'admin_profil_baca',password:pegawai})).ok,false);
  env.ADMIN_KEY=crypto.randomUUID(); verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  const baca=()=>call({action:'admin_profil_baca',password});
  const get=tag=>worker.fetch(new Request('https://local.invalid/?action=profil_sekolah',{headers:tag?{'If-None-Match':tag}:{}}),env);
  const awalTag=(await get()).headers.get('ETag'); assert.ok(awalTag);
  const b={action:'admin_profil_simpan',password,versi:0,permintaan:crypto.randomUUID(),konfirmasi:true,data:{...contoh,internal:'Privat'}};
  assert.equal((await call({...b,password:pegawai})).ok,false);
  assert.equal((await call({...b,konfirmasi:false})).ok,false);
  const pertama=await call(b); assert.equal(pertama.ok,true,pertama.error);
  assert.deepEqual(await call(b),pertama);
  assert.equal((await call({...b,permintaan:crypto.randomUUID()})).kode,'KONFLIK_VERSI');
  assert.equal((await baca()).versi,1);
  const pub=await call('profil_sekolah'); assert.deepEqual(pub.data,validasiProfil(contoh));
  assert.equal((await get(awalTag)).status,200);
  const tag=(await get()).headers.get('ETag'); assert.equal((await get(tag)).status,304);
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='profil_terbit'").get().n,1);
  assert.equal((await call({action:'admin_logout',password})).ok,true);
  assert.equal((await call({...b,versi:1,permintaan:crypto.randomUUID()})).ok,false);
  assert.equal((await call('profil_sekolah')).versi,1);
});
