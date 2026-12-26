import {test} from 'node:test';
import assert from 'node:assert/strict';
import {imporRapor,nilaiRapor} from '../mutu/impor-rapor.mjs';
const opts={tahun:2026,namaSekolah:'SD Contoh Sintetis',konfirmasiIdentitas:true};
function fixture(){
 const rows=Array.from({length:7},()=>[]);
 rows[0]=['Rapor SD Contoh Sintetis 2026'];
 rows[6]=['Kode indikator','Nama indikator','Capaian','Skor 2026','Definisi','Perubahan','Skor sebelumnya','Peringkat','Nasional','Sumber'];
 rows.push(['A.1','Literasi','Baik','75,5%','','Instrumen berbeda','60%','RAHASIA','RAHASIA','internal'],['A.1.skor','Skor','','99'],['','Subindikator','','100'],['A.2','Numerasi','Belum tersedia','-','','',''],['A.3','Karakter','Baik',0],['D.1','[CONTOH]','','90']);
 return {'1. PANDUAN PBD':[],'2. LAPORAN RAPOR':rows,'2.1 REKOM. KESELURUHAN':[['RAHASIA']],'2.2 REKOM. PRIORITAS':[],'3. LEMBAR KERJA RKJP':[],'4. LEMBAR KERJA ARKAS':[]};
}
test('preserves units, zero, missing values and source trend; ignores private columns and subindicators',()=>{
 const r=imporRapor(fixture(),opts);
 assert.deepEqual(r.indikator.map(x=>x.kode),['A.1','A.2','A.3']);
 assert.equal(r.indikator[0].sekarang.nilai,75.5);
 assert.equal(r.indikator[0].sekarang.satuan,'persen');
 assert.equal(r.indikator[0].perubahan,'Instrumen berbeda');
 assert.equal(r.indikator[1].sekarang.nilai,null);
 assert.equal(r.indikator[2].sekarang.nilai,0);
 assert.ok(r.belumTersedia.includes('D.1'));
 assert.ok(!JSON.stringify(r).includes('RAHASIA'));
});
test('rejects wrong school, year, absent confirmation, malformed header and duplicate indicator',()=>{
 for(const o of [{...opts,tahun:2025},{...opts,namaSekolah:'Sekolah lain'},{...opts,konfirmasiIdentitas:false}])assert.throws(()=>imporRapor(fixture(),o));
 let f=fixture();f['2. LAPORAN RAPOR'][6][0]='lain';assert.throws(()=>imporRapor(f,opts));
 f=fixture();f['2. LAPORAN RAPOR'].push(['A.1','Literasi','','50%']);assert.throws(()=>imporRapor(f,opts),/ganda/);
});
test('numeric parsing rejects invalid values rather than inventing scores',()=>{
 assert.equal(nilaiRapor('12,50').nilai,12.5);
 assert.equal(nilaiRapor('tidak tersedia').nilai,null);
 for(const v of ['101%','-2','12,3,4','abc','Infinity'])assert.throws(()=>nilaiRapor(v));
});
