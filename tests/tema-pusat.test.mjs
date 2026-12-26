import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const root='https://sdn05tekarang.sch.id/';
test('semua panel memuat CSS pusat stabil, dengan fallback build untuk aplikasi baru',()=>{
 for(const p of ['bmd/index.html','surat/index.html','operasional/panel.html','belutmetik/bangun.mjs']){
  const s=read(p);
  for(const f of ['tema-bersama.css','panel-ui.css'])assert.ok(s.includes(root+f),p+' '+f);
 }
 assert.ok(read('web/belutmetik.html').includes('href="panel-ui.css"'));
 assert.ok(read('web/style.css').includes('@import url("tema-bersama.css")'));
 assert.ok(read('layanan/index.html').includes(root+'tema-bersama.css'));
 assert.match(read('web/_headers'),/must-revalidate/);
});
test('token sidebar, warna dan ukuran berada di satu sumber',()=>{
 const source=read('web/tema-bersama.css');
 for(const token of ['warna-utama','warna-gelap','font-tema','panel-sidebar','panel-aksen','panel-latar','panel-radius','panel-tinggi-kontrol','panel-lebar-sidebar'])
  assert.ok(source.includes('--'+token+':'),token);
 for(const p of ['web/panel.js','web/belutmetik.html','web/panel-ui.css']){
  assert.match(read(p),/var\(--panel-sidebar/);
  assert.doesNotMatch(read(p),/background:\s*#8f171b/);
 }
});

test('cakupan HTML membedakan website dan aplikasi termasuk Belutmetik lama dan Layanan publik',()=>{
 for(const p of ['web/belutmetik.html','bmd/index.html','surat/index.html','esurat/index.html','operasional/panel.html','layanan/index.html'])
  assert.match(read(p),/<html[^>]*data-tema="aplikasi"/,p);
 for(const p of ['web/index.html','web/profil.html','web/berita.html','web/layanan.html','web/transparansi.html'])
  assert.doesNotMatch(read(p),/<html[^>]*data-tema="aplikasi"/,p);
 assert.match(read('web/belutmetik.html'),/Tema Website/);
 assert.match(read('web/belutmetik.html'),/Tema Aplikasi/);
});
