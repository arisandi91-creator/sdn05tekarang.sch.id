// Paket Worker tanpa deploy, secret atau akses jaringan.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const output=resolve(root,'dist/worker');
const allowed=new Set(["belutmetik","bos","layanan","mutu","worker"]);
const files=new Map();
async function visit(name){
  if(!/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.(?:js|mjs)$/.test(name)||!allowed.has(name.split('/')[0]))throw Error('Modul tidak diizinkan: '+name);
  if(files.has(name))return;
  const source=await readFile(resolve(root,name),'utf8');
  files.set(name,source);
  const dep=async spec=>{
    if(!spec.startsWith('./')&&!spec.startsWith('../'))throw Error('Impor eksternal belum didukung: '+spec);
    await visit(posix.normalize(posix.join(posix.dirname(name),spec)));
  };
  for(const m of source.matchAll(/(?:\bfrom\s*|\bimport\s*)['"]([^'"]+)['"]/g))await dep(m[1]);
  for(const m of source.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g))await dep(m[1]);
}
await visit('worker/worker.js');
await mkdir(output,{recursive:true});
const modules=[];
for(const [name,source] of [...files.entries()].sort(([a],[b])=>a.localeCompare(b))){
  const target=resolve(output,name);
  await mkdir(dirname(target),{recursive:true});
  await writeFile(target,source);
  modules.push({name,type:'application/javascript+module',sha256:createHash('sha256').update(source).digest('hex'),bytes:Buffer.byteLength(source)});
}
await writeFile(resolve(output,'manifest.json'),JSON.stringify({main_module:'worker/worker.js',modules},null,2)+'\n');
const entry=await import(new URL('../dist/worker/worker/worker.js',import.meta.url));
if(typeof entry.default?.fetch!=='function')throw Error('Worker tidak mengekspor fetch.');
console.log('Paket Worker terverifikasi:',modules.length,'modul. Tidak ada deployment.');
