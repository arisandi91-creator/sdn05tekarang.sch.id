import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../bmd/index.html',import.meta.url),'utf8');
const start = html.indexOf('function sinkron(');
const end = html.indexOf('function db(',start);
assert.ok(start >= 0 && end > start);

function bmd() {
  const app = vm.createContext({
    mulaiSinkron:true, sessionStorage:{bmd_session:'uji'}, navigator:{onLine:true},
    memuat:false, konflik:false, siapData:true, terakhirTarik:0,
    data:{kotor:0, rev:1, barang:[]}, antre:Promise.resolve(),
    now:60000, reads:0, writes:0, visible:true,
    $:()=>({hidden:true}), status:()=>{}, tampil:()=>{}, ttd:()=>{}
  });
  vm.runInContext(`
    const Date = { now: () => now };
    const amanTarik = () => visible;
    const kirim = () => writes++;
    globalThis.api = async () => { reads++; return {barang:['uji'],rev:2}; };
    ${html.slice(start,end)}
  `,app);
  return app;
}

test('BMD menggabungkan pemicu bersamaan dan membatasi baca per menit', async () => {
  const app = bmd();
  await Promise.all([app.sinkron(),app.sinkron(),app.sinkron(true)]);
  assert.equal(app.reads,1);
  assert.equal(app.data.rev,2);
  app.now += 59999;
  await app.sinkron();
  assert.equal(app.reads,1);
  app.now++;
  await app.sinkron();
  assert.equal(app.reads,2);
});

test('BMD menunda saat offline atau konflik dan mendahulukan perubahan lokal', async () => {
  const app = bmd();
  app.navigator.onLine = false;
  await app.sinkron(true);
  app.navigator.onLine = true;
  app.konflik = true;
  await app.sinkron(true);
  app.konflik = false;
  app.data.kotor = 1;
  await app.sinkron();
  assert.equal(app.reads,0);
  assert.equal(app.writes,1);
});

test('BMD tidak menimpa perubahan yang muncul selama pemuatan', async () => {
  const app = bmd();
  app.api = async () => {
    app.data.kotor = 1;
    return {barang:['server'],rev:3};
  };
  await app.sinkron();
  assert.equal(app.data.rev,1);
  assert.equal(app.data.kotor,1);
  assert.equal(app.memuat,false);
});
