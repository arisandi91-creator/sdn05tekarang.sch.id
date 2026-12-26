import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../worker/worker.js',import.meta.url),'utf8');
const start=source.indexOf('const scopePegawai=');
const end=source.indexOf('async function daftarAplikasi',start);
assert.ok(start>=0&&end>start,'scope registry must exist');
const registry=vm.runInNewContext(source.slice(start,end)+'\n({roleScope,kodeAplikasi})',{URL});
test('six employee scopes map to their exact permissions',()=>{
 for(const [scope,role] of Object.entries({humas:'humas',surat:'surat',esurat:'surat',bmd:'bmd',bos:'bos',mutu:'mutu',layanan:'layanan'})) assert.equal(registry.roleScope(scope),role);
});
test('unknown, inherited and SQL-like scopes are rejected',()=>{
 for(const scope of ['admin','constructor','__proto__','toString','bos OR 1=1','',null,{},['bos']]) assert.equal(registry.roleScope(scope),null);
});
test('trusted app URLs are exact, HTTPS and school-owned',()=>{
 for(const role of ['humas','surat','bmd','bos','mutu','layanan']) assert.equal(registry.kodeAplikasi('https://'+role+'.sdn05tekarang.sch.id/'),role);
 for(const url of ['https://bos.sdn05tekarang.sch.id.evil.example/','http://bos.sdn05tekarang.sch.id/','https://bos.sdn05tekarang.sch.id/other','https://bos.sdn05tekarang.sch.id/?x=1','https://a@bos.sdn05tekarang.sch.id/','invalid']) assert.equal(registry.kodeAplikasi(url),'');
});
