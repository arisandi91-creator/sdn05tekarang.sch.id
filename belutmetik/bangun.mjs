// Bangun satu aplikasi dari sumber panel migrasi yang sama.
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
const dir = 'dist/belutmetik/';
await mkdir(dir + 'img', { recursive: true });
for (const name of [
  'panel.js',
  'jembatan.js',
  'style.css',
  'panel-ui.css',
  'tema-bersama.css',
  'app.js',
  'data-sekolah.js',
  'img/logo.webp',
])
  await copyFile('web/' + name, dir + name);
await copyFile('belutmetik/pusat.js', dir + 'pusat.js');
const html = (await readFile('web/belutmetik.html', 'utf8'))
  .replace('<body class="admin">', '<body data-pusat class="admin">')
  .replace('</body>', '<script src="pusat.js"></script></body>');
await writeFile(dir + 'index.html', html);
