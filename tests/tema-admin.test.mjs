import test from 'node:test';
import assert from 'node:assert/strict';
import {sekolah} from './d1.mjs';
import {bawaan,validasiTema,cssTema} from '../worker/tema.mjs';
test('tema hanya menerima token aman dan kontras dasar',()=>{
 assert.ok(validasiTema(bawaan));
 for(const input of [{...bawaan,utama:'#ffffff'},{...bawaan,latar:'#000000'},{...bawaan,font:'Arial;url(x)'},{...bawaan,aksen:'#abc;}'},{...bawaan,radius:100},{...bawaan,rahasia:'x'}])assert.equal(validasiTema(input),null);
 assert.match(cssTema(bawaan),/@media screen/);
});
test('tema global berversi, hanya admin, retry dan konflik diaudit',async t=>{
 const {call,login,verify,env,sql}=await sekolah(t);
 const pegawai=await login('humas');
 assert.equal((await call({action:'admin_tema_baca',password:pegawai})).ok,false);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
 const before=await call({action:'admin_tema_baca',password});assert.equal(before.versi,0);
 const b={action:'admin_tema_simpan',password,versi:0,tema:{...bawaan,utama:'#1e40af',gelap:'#1e3a8a',font:'Arial'},konfirmasi:true,permintaan:crypto.randomUUID()};
 assert.equal((await call({...b,password:pegawai})).ok,false);
 assert.equal((await call(b)).ok,true);assert.equal((await call(b)).ok,true);
 assert.equal((await call({...b,permintaan:crypto.randomUUID()})).ok,false);
 assert.equal((await call({action:'admin_tema_baca',password})).tema.utama,'#1e40af');
 assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='tema_terbit'").get().n,1);
 assert.equal((await call({...b,versi:1,reset:true,permintaan:crypto.randomUUID()})).ok,true);
 assert.equal((await call({action:'admin_tema_baca',password})).tema.utama,bawaan.utama);
});
