import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const s=read('web/panel.js');
const start=s.indexOf('const ikonMenu='),end=s.indexOf('function pasangIkonMenu',start);
const {ikonMenu,aliasIkon}=vm.runInNewContext(s.slice(start,end)+'\n({ikonMenu,aliasIkon})');
test('semua fungsi sidebar saat ini punya ikon eksplisit',()=>{
 const keys=['ringkas','kode','barang','kw','input','ruang','dokumen','atur','buat','masuk','keluar','arsip','manual','master','pantau','notifikasi','evaluasi','log','keamanan','cadangan','kesehatan','ringkasan','berita','dokumentasi','pengumuman','kalender','slider','buku_tamu','btk','btkp','pengaduan','survei','skm','impor','penerimaan','rapor','tab-layanan','tab-berita','tab-umum','tab-slider','tab-kalender','tab-dapodik','tab-personel','tab-link','tab-akun','tab-sandi'];
 for(const k of keys)assert.ok(Object.hasOwn(ikonMenu,aliasIkon[k]||k),k);
 assert.equal(aliasIkon.ringkasan,'ringkas');
 assert.equal(aliasIkon['tab-kalender'],'kalender');
 assert.equal(aliasIkon['tab-berita'],'berita');
 assert.equal(aliasIkon['tab-sandi'],'atur');
 assert.match(read('operasional/panel-tugas.js'),/pnIkonMenu\(b,t\)/);
 assert.match(read('belutmetik/pusat.js'),/pnIkonMenu\(b,/);
});
