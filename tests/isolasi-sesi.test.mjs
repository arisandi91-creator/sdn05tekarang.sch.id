import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const source=readFileSync(new URL('../worker/worker.js',import.meta.url),'utf8');
const block=source.slice(source.indexOf("if(a==='akun_pindah'){"),source.indexOf("if(a==='akun_pindah_info'){"));
const sql=[...block.matchAll(/db\.prepare\('([^']+)'\)/g)].map(x=>x[1]);
test('transfer cleanup and origin session deletion preserve other devices',()=>{
 assert.equal(sql.length,2);
 const db=new DatabaseSync(':memory:');
 try{
 db.exec("CREATE TABLE akun_sesi(token TEXT PRIMARY KEY,id TEXT,scope TEXT,versi TEXT,expires INTEGER); CREATE TABLE akun_pindah(kode TEXT PRIMARY KEY,id TEXT,scope TEXT,versi TEXT,expires INTEGER); INSERT INTO akun_sesi VALUES('device-a','p1','esurat','v1',9999),('device-b','p1','esurat','v1',9999),('device-c','p2','bmd','v1',9999); INSERT INTO akun_pindah VALUES('other-transfer','p1','bmd','v1',9999),('expired','p1','bmd','v1',1),('current-transfer','p1','bmd','v1',9999)");
 db.prepare(sql[0]).run(100);
 assert.equal(db.prepare("SELECT count(*) AS n FROM akun_pindah WHERE kode='other-transfer'").get().n,1);
 assert.equal(db.prepare("SELECT count(*) AS n FROM akun_pindah WHERE kode='expired'").get().n,0);
 db.prepare(sql[1]).run('device-a','esurat','p1','missing');
 assert.equal(db.prepare("SELECT count(*) AS n FROM akun_sesi").get().n,3);
 db.prepare(sql[1]).run('device-a','esurat','p1','current-transfer');
 assert.deepEqual(db.prepare("SELECT token FROM akun_sesi ORDER BY token").all().map(x=>x.token),['device-b','device-c']);
 }finally{db.close();}
});
