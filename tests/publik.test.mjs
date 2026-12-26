import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function portal(fetch) {
  const storage = new Map();
  let now = 0;
  const context = vm.createContext({
    window: {}, URL, AbortController, fetch, setTimeout, clearTimeout,
    Date: { now: () => now },
    sessionStorage: { getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v) }
  });
  for (const file of ['data-sekolah.js','app.js']) {
    vm.runInContext(readFileSync(new URL('../web/' + file, import.meta.url), 'utf8'), context);
  }
  return { load: context.window.ambilDataPublik, calendar: context.ambilKalenderPendidikan,
    advance(ms) { now += ms; } };
}

for (const [action, ttl] of Object.entries({kalender_list:180000, slider_list:300000, pengumuman_list:60000})) {
  test(action + ' memakai satu GET hingga batas cache', async () => {
    const calls = [];
    const p = portal(async url => {
      calls.push(new URL(url).searchParams.get('action'));
      return Response.json({ok:true, data:[], koreksi_hijriah:1});
    });
    const get = action === 'kalender_list' ? p.calendar : () => p.load(action);
    const [a,b] = await Promise.all([get(),get()]);
    assert.equal(a,b);
    p.advance(ttl-1);
    assert.equal((await get()).koreksi_hijriah,1);
    assert.deepEqual(calls,[action]);
    p.advance(1);
    await get();
    assert.equal(calls.length,2);
    if (action === 'kalender_list') {
      await get(true);
      assert.equal(calls.length,3);
    }
  });
}

test('kalender gagal tanpa POST otomatis dan bisa dimuat ulang', async () => {
  let calls = 0;
  const p = portal(async () => {
    calls++;
    if (calls === 1) return new Response('', {status:429});
    return Response.json({ok:true, data:calls === 2 ? null : []});
  });
  await assert.rejects(p.calendar(), /gagal/);
  assert.equal(calls,1);
  await assert.rejects(p.calendar(), /valid/);
  assert.equal((await p.calendar()).data.length,0);
  assert.equal(calls,3);
});

test('aksi privat tidak dikirim melalui cache publik', async () => {
  let calls = 0;
  const p = portal(() => calls++);
  await assert.rejects(p.load('admin_slider_list'), /tidak didukung/);
  assert.equal(calls,0);
});

test('berita beranda dan daftar lengkap memiliki cache terpisah', async () => {
  const limits = [];
  const p = portal(async url => {
    const params = new URL(url).searchParams;
    assert.equal(params.get('action'),'berita_list');
    limits.push(params.get('limit'));
    return Response.json({ok:true,data:[]});
  });
  for (let i=0; i<2; i++) {
    await p.load('berita_terbaru');
    await p.load('berita_list');
  }
  assert.deepEqual(limits,['3',null]);
});

test('cache pengumuman tidak melewati tengah malam WIB', async () => {
  let calls = 0;
  const p = portal(async () => {
    calls++;
    return Response.json({ok:true,data:[]});
  });
  p.advance(Date.parse('2026-12-31T16:59:59Z'));
  await p.load('pengumuman_list');
  p.advance(1000);
  await p.load('pengumuman_list');
  assert.equal(calls,2);
});

test('profil dan visi misi memakai satu respons publik dan cache lima menit', async () => {
  const calls=[];
  const p=portal(async url=>{
    calls.push(new URL(url).searchParams.get('action'));
    return Response.json({ok:true,data:{profil:null,visiMisi:{visi:'Visi uji',misi:['Misi uji']}}});
  });
  const [a,b]=await Promise.all([p.load('data_portal'),p.load('data_portal')]);
  assert.equal(a,b);
  assert.equal(a.data.visiMisi.visi,'Visi uji');
  p.advance(299999);
  assert.equal((await p.load('data_portal')).data.visiMisi.visi,'Visi uji');
  assert.deepEqual(calls,['data_portal']);
  p.advance(1);
  await p.load('data_portal');
  assert.deepEqual(calls,['data_portal','data_portal']);
});
test('respons gabungan tidak valid ditolak',async()=>{
  const p=portal(async()=>Response.json({ok:true,data:[]}));
  await assert.rejects(p.load('data_portal'),/valid/);
});
