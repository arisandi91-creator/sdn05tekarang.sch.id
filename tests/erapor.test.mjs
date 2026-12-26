import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/penjaga-erapor.js';

for (const [mode, upstream, status, text] of [
  ['buka',200,200,'halaman uji'],
  ['buka',502,503,'pemeliharaan'],
  ['buka',504,503,'pemeliharaan'],
  ['buka',530,503,'pemeliharaan'],
  ['buka',null,503,'pemeliharaan'],
  ['tutup',null,503,'belum dimulai'],
  ['maintenance',null,503,'pemeliharaan'],
  [null,null,503,'pemeliharaan'],
]) {
  test(`e-Rapor mode ${mode ?? 'DB gagal'}, asal ${upstream ?? 'tidak tersedia'}`, async t => {
    const first = t.mock.fn(async () => {
      if (!mode) throw Error('DB offline');
      return {v:mode};
    });
    const DB = {prepare:()=>({bind:()=>({first})})};
    const origin = t.mock.method(globalThis,'fetch',async () => {
      if (!upstream) throw Error('offline');
      return new Response('halaman uji',{status:upstream});
    });
    const res = await worker.fetch(new Request('https://example.invalid/'),{DB});
    assert.equal(first.mock.callCount(),1);
    assert.equal(origin.mock.callCount(),mode === 'buka' ? 1 : 0);
    assert.equal(res.status,status);
    if (status===503) assert.equal(res.headers.get('cache-control'),'no-store');
    assert.ok((await res.text()).includes(text));
  });
}
