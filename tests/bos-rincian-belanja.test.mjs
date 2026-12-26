import {test} from 'node:test';
import assert from 'node:assert/strict';
import {identitasBelanja,validasiBelanja,rekapBelanja} from '../bos/validasi-rincian-belanja.mjs';
const ident={npsn:'00000001',namaSekolah:'SD Sintetis',tahun:2026,sumber:'Dana sintetis'};
const row=(realisasi,jumlah)=>({tanggal:'12-03-2026',noBku:'BNU01',uraian:'Barang contoh',realisasi,jumlah,sisa:1000-jumlah});
const fixture=()=>({...ident,bulan:3,anggaran:1000,konfirmasiSumber:true,halamanLengkap:true,tabelValid:true,totalTercetak:350,baris:[row(100,350),row(100,100),row(150,250)]});
test('header identifies period without filename',()=>{
 const t='BUKU PEMBANTU RINCIAN OBJEK BELANJA\nBulan Maret Tahun 2026\nNPSN : 00000001\nNama Sekolah : SD Sintetis\nAnggaran Belanja : Rp. 1.000';
 assert.deepEqual(identitasBelanja(t,ident),{npsn:ident.npsn,namaSekolah:ident.namaSekolah,tahun:2026,bulan:3,anggaran:1000});
 assert.throws(()=>identitasBelanja(t.replace('MARET','ABC').replace('Maret','ABC'),ident));
 assert.throws(()=>identitasBelanja(t,{...ident,npsn:'00000002'}));
});
test('out-of-order rows and repeated evidence remain valid',()=>{
 const r=validasiBelanja(fixture(),ident);assert.equal(r.realisasi,350);assert.equal(r.jumlahBaris,3);assert.equal(r.kategoriTerverifikasi,false);
 assert.ok(!JSON.stringify(r).includes('Barang contoh'));
});
test('zero-spending and missing months are distinct',()=>{
 const empty={...fixture(),bulan:1,baris:[],totalTercetak:null};
 const r=rekapBelanja([fixture(),empty],ident);assert.equal(r.bulan[0].realisasi,0);assert.equal(r.bulan[1].realisasi,null);assert.equal(r.bulan[2].realisasi,350);assert.equal(r.lengkap,false);
 assert.throws(()=>rekapBelanja([fixture(),fixture()],ident),/ganda/);
});
test('rejects incomplete, unconfirmed and inconsistent documents',()=>{
 for(const patch of [{halamanLengkap:false},{tabelValid:false},{konfirmasiSumber:false},{totalTercetak:349},{baris:[row(100,100),row(100,100)]},{baris:[row(100,200)],totalTercetak:100},{baris:[{...row(100,100),tanggal:'31-02-2026'}],totalTercetak:100},{baris:[{...row(100,100),sisa:901}],totalTercetak:100}])assert.throws(()=>validasiBelanja({...fixture(),...patch},ident));
});
