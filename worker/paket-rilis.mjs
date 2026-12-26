// Paket Worker tanpa deploy, tanpa konfigurasi secret, tanpa akses jaringan.
import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const output=resolve(root,'../dist/worker');
const files=new Map();
async function visit(name){
  if(!/^[a-zA-Z0-9_-]+\.(?:js|mjs)$/.test(name))throw Error('Modul tidak diizinkan: '+name);
  if(files.has(name))return;
  const source=await readFile(resolve(root,name),'utf8');
  files.set(name,source);
  for(const m of source.matchAll(/(?:\bfrom\s*|\bimport\s*)['"]([^'"]+)['"]/g)){
    if(!m[1].startsWith('./'))throw Error('Impor eksternal belum didukung: '+m[1]);
    await visit(m[1].slice(2));
  }
  for(const m of source.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)){
    if(!m[1].startsWith('./'))throw Error('Impor dinamis eksternal: '+m[1]);
    await visit(m[1].slice(2));
  }
}
await visit('worker.js');
await mkdir(output,{recursive:true});
const modules=[];
for(const [name,source] of [...files.entries()].sort(([a],[b])=>a.localeCompare(b))){
  await writeFile(resolve(output,name),source);
  modules.push({name,type:'application/javascript+module',sha256:createHash('sha256').update(source).digest('hex'),bytes:Buffer.byteLength(source)});
}
await writeFile(resolve(output,'manifest.json'),JSON.stringify({main_module:'worker.js',modules},null,2)+'\n');
const entry=await import(new URL('../dist/worker/worker.js',import.meta.url));
if(typeof entry.default?.fetch!=='function')throw Error('Worker tidak mengekspor fetch.');
console.log('Paket Worker terverifikasi:',modules.length,'modul. Tidak ada deployment.');
