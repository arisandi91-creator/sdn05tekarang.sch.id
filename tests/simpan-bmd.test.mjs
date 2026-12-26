import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../bmd/index.html',import.meta.url),'utf8');
const start = html.indexOf('async function simpanKeServer(');
const end = html.indexOf('function sinkron(',start);
assert.ok(start >= 0 && end > start);

function app(api) {
  const ctx = vm.createContext({
    api, siapData:true, konflik:false, menyimpan:false, ubah:1,
    sessionStorage:{bmd_session:'uji'}, navigator:{onLine:true},
    data:{rev:2,kotor:1,barang:['awal']}, antre:Promise.resolve(), status:()=>{}
  });
  vm.runInContext(html.slice(start,end),ctx);
  return ctx;
}

test('BMD menyimpan perubahan susulan memakai revisi pertama sebelum antrean selesai', async () => {
  const calls = [];
  const first = Promise.withResolvers();
  const started = Promise.withResolvers();
  const ctx = app(async ({rev,barang}) => {
    calls.push([rev,barang[0]]);
    started.resolve();
    return calls.length === 1 ? first.promise : {rev:rev+1};
  });
  const pending = ctx.kirim();
  await started.promise;
  ctx.ubah++;
  ctx.data.barang[0]='baru';
  const next = ctx.kirim();
  assert.equal(calls.length,1);
  first.resolve({rev:3});
  await Promise.all([pending,next]);
  assert.deepEqual(calls,[[2,'awal'],[3,'baru']]);
  assert.equal(ctx.data.rev,4);
  assert.equal(ctx.data.kotor,0);
});

for (const issue of ['konflik','offline','revisi sama','revisi kosong']) {
  test('BMD mempertahankan perubahan saat '+issue,async () => {
    let calls=0;
    const ctx=app(async () => {
      calls++;
      if (issue==='konflik') throw Error('Data di database sudah berubah');
      if (issue==='offline') throw Error('Koneksi gagal');
      return issue==='revisi sama' ? {rev:2} : {};
    });
    await ctx.kirim();
    assert.equal(calls,1);
    assert.equal(ctx.data.kotor,1);
    assert.equal(ctx.data.rev,2);
    assert.equal(ctx.konflik,issue==='konflik');
    assert.equal(ctx.menyimpan,false);
  });
}
