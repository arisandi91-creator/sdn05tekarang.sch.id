import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import vm from 'node:vm';
const source=readFileSync(new URL('../worker/worker.js',import.meta.url),'utf8');
const start=source.indexOf('const syaratAgenda =');
const end=source.indexOf('const konflikAgenda =',start);
assert.ok(start>=0&&end>start);
const syarat=vm.runInNewContext(source.slice(start,end)+'\nsyaratAgenda',{kolomD1:()=>['id','Perihal','Tujuan_Penerima','Link_PDF']});
test('two editors cannot overwrite or delete a newer agenda snapshot',()=>{
 const db=new DatabaseSync(':memory:');
 try{
 db.exec("CREATE TABLE agenda(id TEXT PRIMARY KEY,Perihal TEXT,Tujuan_Penerima TEXT,Link_PDF TEXT); INSERT INTO agenda VALUES('a','Awal','Tujuan',NULL)");
 const original=db.prepare('SELECT * FROM agenda WHERE id=?').get('a');
 const a=syarat('es_keluar',original),b=syarat('es_keluar',original);
 assert.equal(db.prepare('UPDATE agenda SET Perihal=? WHERE '+a.sql).run('Pegawai A',...a.nilai).changes,1);
 assert.equal(db.prepare('UPDATE agenda SET Perihal=? WHERE '+b.sql).run('Pegawai B',...b.nilai).changes,0);
 assert.equal(db.prepare('DELETE FROM agenda WHERE '+b.sql).run(...b.nilai).changes,0);
 assert.equal(db.prepare('SELECT Perihal FROM agenda').get().Perihal,'Pegawai A');
 const fresh=syarat('es_keluar',db.prepare('SELECT * FROM agenda').get());
 assert.equal(db.prepare('DELETE FROM agenda WHERE '+fresh.sql).run(...fresh.nilai).changes,1);
 }finally{db.close();}
});
test('scan update cannot replace existing scan or recreate a deleted agenda',()=>{
 const sql=source.match(/prepare\('(UPDATE agenda_surat_keluar SET Link_PDF=\? WHERE id=\? AND Status_Kode=\? AND Link_PDF=\?)'/)?.[1];
 assert.ok(sql);
 const db=new DatabaseSync(':memory:');
 try{
 db.exec("CREATE TABLE agenda_surat_keluar(id TEXT PRIMARY KEY,Status_Kode TEXT,Link_PDF TEXT); INSERT INTO agenda_surat_keluar VALUES('a','Manual','-')");
 const q=db.prepare(sql);
 assert.equal(q.run('scan-1','a','Manual','-').changes,1);
 assert.equal(q.run('scan-2','a','Manual','-').changes,0);
 assert.equal(q.run('scan-3','deleted','Manual','-').changes,0);
 }finally{db.close();}
});
