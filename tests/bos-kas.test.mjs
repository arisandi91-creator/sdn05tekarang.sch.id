import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rekonsiliasiKas} from '../bos/rekonsiliasi-kas.mjs';
import {validasiBku,rekapBku} from '../bos/validasi-bku.mjs';
import {identitasBku} from '../bos/identitas-bku.mjs';
test('withdrawal, cash purchase and redeposit preserve combined balance',()=>{
 const r=rekonsiliasiKas({awal:{bank:1000,tunai:0},akhir:{bank:800,tunai:50},transaksi:[
 {jenis:'tarik_tunai',nominal:500},{jenis:'belanja',kanal:'tunai',nominal:150,kategori:'01'},
 {jenis:'setor_tunai_internal',nominal:300}]});
 assert.equal(r.belanja,150);assert.equal(r.danaBos,0);assert.equal(r.saldoAkhir,850);
});
test('unknown classification and invalid balances block reconciliation',()=>{
 const d={awal:{bank:1000,tunai:0},akhir:{bank:1000,tunai:0},transaksi:[]};
 assert.throws(()=>rekonsiliasiKas({...d,transaksi:[{jenis:'setor',nominal:100,kanal:'bank'}]}));
 assert.throws(()=>rekonsiliasiKas({...d,transaksi:[{jenis:'tarik_tunai',nominal:2000}]}));
 assert.throws(()=>rekonsiliasiKas({...d,akhir:{bank:900,tunai:100}}));
});
const ident={npsn:'00000001',tahun:2026,sumber:'Dana sintetis'};
const doc={...ident,bulan:1,saldoAwal:100,saldoAkhir:100,totalPenerimaan:100,totalPengeluaran:0,transaksi:[{uraian:'Bunga Bank',penerimaan:0,pengeluaran:0,saldo:100}]};
test('opening balance and zero-flow rows are not new receipts',()=>{
 assert.equal(validasiBku(doc,ident).penerimaan,0);
 const r=rekapBku([doc],ident);assert.equal(r.penerimaan,0);assert.equal(r.lengkap,false);assert.equal(r.bulanBelumTersedia.length,11);
 assert.throws(()=>rekapBku([doc,doc],ident),/ganda/);
});
test('BKU identity uses document content',()=>{
 const t='BUKU KAS UMUM\nBULAN : MARET TAHUN : 2026\nNPSN : 00000001\nNama Sekolah : SD Sintetis\nSumber Dana : Dana sintetis';
 assert.equal(identitasBku(t,{npsn:'00000001',namaSekolah:'SD Sintetis'}).bulan,3);
 assert.throws(()=>identitasBku(t,{npsn:'00000002'}));
 assert.throws(()=>identitasBku(t.replace('MARET','ABC')));
});
