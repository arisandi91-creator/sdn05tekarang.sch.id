import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

// Sementara root Pages masih esurat. Penyuntingan hanya di surat.
test('hasil salinan kompatibilitas Pages sesuai sumber surat',()=>{
 const files=readdirSync('surat').sort();
 assert.deepEqual(readdirSync('esurat').sort(),files);
 for(const f of files)assert.ok(readFileSync('surat/'+f).equals(readFileSync('esurat/'+f)),f);
});
