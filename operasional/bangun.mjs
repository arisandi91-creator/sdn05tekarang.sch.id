import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
const input = await readFile('operasional/panel.html', 'utf8');
for (const [scope, nama] of Object.entries({
  humas: 'Kelola Humas',
  layanan: 'Pelayanan Publik',
  bos: 'Kelola BOS',
  mutu: 'Kelola Mutu',
})) {
  const dir = 'dist/' + scope + '/';
  await mkdir(dir, { recursive: true });
  for (const name of ['panel.js', 'jembatan.js', 'tema-bersama.css', 'panel-ui.css'])
    await copyFile('web/' + name, dir + name);
  for (const name of ['akses.js', 'panel-tugas.js']) await copyFile('operasional/' + name, dir + name);
  if (['bos', 'mutu'].includes(scope)) await copyFile('operasional/riwayat.mjs', dir + 'riwayat.mjs');
  if (scope === 'bos') {
    for (const name of ['ekstrak.mjs', 'impor.mjs', 'validasi-rkas.mjs', 'validasi-rincian-belanja.mjs'])
      await copyFile('bos/' + name, dir + name);
    if (process.argv[3]) await copyFile(process.argv[3] + '/../LICENSE', dir + 'LICENSE-pdfjs.txt');
    if (process.argv[3])
      for (const name of ['pdf.min.mjs', 'pdf.worker.min.mjs'])
        await copyFile(process.argv[3] + '/' + name, dir + name);
  }
  if (scope === 'mutu') {
    await copyFile(process.argv[2], dir + 'jszip.min.js');
    for (const name of ['impor-rapor.mjs', 'xlsx.mjs', 'visi-misi.mjs', 'form-visi-misi.mjs']) await copyFile('mutu/' + name, dir + name);
  }
  await copyFile(scope + '/tugas.mjs', dir + 'tugas.mjs');
  await writeFile(
    dir + (scope === 'layanan' ? 'petugas' : 'index') + '.html',
    input
      .replaceAll('@scope', scope)
      .replaceAll('@nama', nama)
      .replace('<!--deps-->', scope === 'mutu' ? '<script src="jszip.min.js"></script>' : ''),
  );
}
for (const name of ['skm.mjs', 'publik.mjs', 'index.html'])
  await copyFile('layanan/' + name, 'dist/layanan/' + name);
