import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validasiVisiMisi } from '../mutu/visi-misi.mjs';
test('visi dan misi hanya mengeluarkan bidang publik yang diizinkan', () => {
  assert.deepEqual(validasiVisiMisi({ visi: '  Visi sekolah. ', misi: [' Misi pertama. '], internal: 'privat' }), { visi: 'Visi sekolah.', misi: ['Misi pertama.'] });
});
test('menolak data kosong, HTML, tipe salah, kontrol dan duplikat', () => {
  for (const data of [null, {}, { visi: '', misi: ['A'] }, { visi: '<script>', misi: ['A'] }, { visi: 'A', misi: [] }, { visi: 'A', misi: ['B', 'b'] }, { visi: 'A', misi: [42] }, { visi: 'A', misi: ['B\u0000'] }, { visi: 'A'.repeat(2001), misi: ['B'] }, { visi: 'A', misi: Array.from({length:21}, (_,i)=>String(i)) }]) assert.throws(() => validasiVisiMisi(data));
});
