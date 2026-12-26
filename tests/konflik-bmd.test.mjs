import {audit} from '../worker/kendali.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../worker/worker.js',import.meta.url),'utf8');
const start=source.indexOf('const guard =',source.indexOf('async function bmd(b)'));
const end=source.indexOf('if(!hasil[hasil.length-1]',start);
assert.ok(start>=0&&end>start);
const execute=vm.runInNewContext('(async (db,rev,barang,b)=>{'+source.slice(start,end)+'return hasil;})',{audit,actor:{id:'uji',jenis:'pegawai'},fingerprint:'uji'});
test('BMD atomic revision guard rejects an entire stale write',async()=>{
 const d=new DatabaseSync(':memory:');
 try{
 d.exec("CREATE TABLE audit_log(ms,jenis,aktor,scope,aksi,objek,hasil); CREATE TABLE setelan(k TEXT PRIMARY KEY,v TEXT); CREATE TABLE bmd_barang(urut INTEGER PRIMARY KEY,kib TEXT,kode TEXT,nama TEXT,jumlah TEXT,harga TEXT,tanggal TEXT,isi TEXT); INSERT INTO setelan VALUES('bmd_rev','2'); INSERT INTO bmd_barang(isi) VALUES('{\"nama\":\"Awal\"}')");
 const db={prepare(sql){return {bind(...args){return {sql,args}}}},async batch(items){d.exec('BEGIN');try{const r=items.map(x=>({meta:{changes:d.prepare(x.sql).run(...x.args).changes}}));d.exec('COMMIT');return r}catch(e){d.exec('ROLLBACK');throw e}}};
 const awal=[{nama:'Awal'}];
 const a=await execute(db,2,awal,{barang:[{nama:'A'}],ttd:{tempat:'A'}});
 assert.equal(a.at(-1).meta.changes,1);
 const b=await execute(db,2,awal,{barang:[{nama:'B'}],ttd:{tempat:'B'}});
 assert.ok(b.every(x=>x.meta.changes===0));
 assert.equal(JSON.parse(d.prepare('SELECT isi FROM bmd_barang').get().isi).nama,'A');
 assert.equal(d.prepare("SELECT v FROM setelan WHERE k='bmd_rev'").get().v,'3');
 assert.equal(JSON.parse(d.prepare("SELECT v FROM setelan WHERE k='bmd_ttd'").get().v).tempat,'A');
 assert.deepEqual(JSON.parse(d.prepare("SELECT v FROM setelan WHERE k='bmd_cadangan'").get().v),awal);
 }finally{d.close()}
});
