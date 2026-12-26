import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { execFileSync } from 'node:child_process';

let count = 0;
for (const dir of ['web','surat','bmd','worker','bos','mutu','belutmetik','humas','layanan','operasional']) {
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)) {
    const filename = dir + '/' + file;
    if (file.endsWith('.mjs') || file.endsWith('.js') || file.endsWith('.cjs')) {
      execFileSync(process.execPath,['--check',filename],{stdio:'inherit'});
      count++;
    }
    if (!file.endsWith('.html')) continue;
    const html = readFileSync(filename,'utf8');
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=|application\/(ld\+)?json/i.test(match[1]) || !match[2].trim()) continue;
      const lineOffset = html.slice(0,match.index).split('\n').length - 1;
      new Script(match[2],{filename,lineOffset});
      count++;
    }
  }
}
console.log(count, 'skrip diperiksa');
