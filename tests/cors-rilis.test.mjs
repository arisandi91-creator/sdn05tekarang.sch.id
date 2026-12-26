import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/worker.js';

const api='https://api.sdn05tekarang.sch.id/';
const domains=['sdn05tekarang.sch.id','www.sdn05tekarang.sch.id',...['belutmetik','humas','bos','mutu','layanan','surat','bmd'].map(x=>x+'.sdn05tekarang.sch.id'),'sdn05-surat.pages.dev','sdn05-bmd.pages.dev','sdn05-esurat.pages.dev','sdn05tekarang.pages.dev','sdn05tekarang-site.pages.dev'];
const env={get DB(){return undefined;},TURNSTILE_SITEKEY:'sintetis'};
test('Preflight semua domain resmi dan jalur lama tidak mengakses D1',async()=>{
  for(const domain of domains){
    const origin='https://'+domain;
    const response=await worker.fetch(new Request(api,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,authorization'}}),env);
    assert.equal(response.status,200,domain);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin,domain);
    assert.match(response.headers.get('Access-Control-Allow-Headers'),/Authorization/i);
    assert.match(response.headers.get('Vary'),/Origin/i);
  }
});
test('Asal asing dan Pages baru selain domain resmi ditolak sebelum D1',async()=>{
  for(const origin of ['https://asing.example','null','https://sdn05tekarang.sch.id.asing.example','http://belutmetik.sdn05tekarang.sch.id',...['belutmetik','humas','bos','mutu','layanan'].map(x=>'https://sdn05-'+x+'.pages.dev')]){
    for(const method of ['OPTIONS','POST','PUT']){
      const r=await worker.fetch(new Request(api,{method,headers:{Origin:origin}}),env);
      assert.equal(r.status,403,origin+' '+method);
    }
  }
});
test('Konfigurasi Turnstile tersedia tanpa operasi D1',async()=>{
  const r=await worker.fetch(new Request(api+'?action=turnstile_config',{headers:{Origin:'https://belutmetik.sdn05tekarang.sch.id'}}),env);
  assert.equal(r.status,200);
  assert.deepEqual(await r.json(),{ok:true,sitekey:'sintetis',faktorAdmin:false});
});
