import { indikatorPublik } from './impor-rapor.mjs';
export const internal = [
  '2.1 REKOM. KESELURUHAN',
  '2.2 REKOM. PRIORITAS',
  '3. LEMBAR KERJA RKJP',
  '4. LEMBAR KERJA ARKAS',
];
export async function matriks(file, nama = '2. LAPORAN RAPOR') {
  if (!file || file.size > 15 * 1024 * 1024) throw Error('Pilih XLSX hingga 15 MB.');
  const zip = await window.JSZip.loadAsync(file);
  const xml = async (path) => {
    const item = zip.file(path);
    if (!item || item._data?.uncompressedSize > 30000000)
      throw Error('Bagian XLSX tidak tersedia atau terlalu besar.');
    const raw = await item.async('string');
    if (raw.length > 30000000 || /<!DOCTYPE/i.test(raw)) throw Error('Format XML tidak didukung.');
    const d = new DOMParser().parseFromString(raw, 'application/xml');
    if (d.querySelector('parsererror')) throw Error('XML tidak valid.');
    return d;
  };
  const nodes = (d, name) => Array.from(d.getElementsByTagNameNS('*', name));
  const wb = await xml('xl/workbook.xml');
  const privat = internal.includes(nama);
  if (!privat && nama !== '2. LAPORAN RAPOR') throw Error('Sheet tidak didukung.');
  const sheets = nodes(wb, 'sheet').filter((s) => s.getAttribute('name') === nama);
  if (sheets.length !== 1) throw Error('Periksa sheet ' + nama + '.');
  const id = sheets[0].getAttribute('r:id');
  const rel = nodes(await xml('xl/_rels/workbook.xml.rels'), 'Relationship').find(
    (x) => x.getAttribute('Id') === id,
  );
  const target = rel?.getAttribute('Target')?.replace(/^\/xl\//, '');
  if (!target || !/^worksheets\/[^/]+\.xml$/.test(target)) throw Error('Lokasi laporan tidak valid.');
  const teks = (x) =>
    nodes(x, 't')
      .map((t) => t.textContent)
      .join('');
  const strings = zip.file('xl/sharedStrings.xml')
    ? nodes(await xml('xl/sharedStrings.xml'), 'si').map(teks)
    : [];
  const metadata = { npsn: [], pembaruan: '' };
  const rows = privat ? [] : Array.from({ length: 7 }, () => []);
  for (const row of nodes(await xml('xl/' + target), 'row')) {
    const idx = Number(row.getAttribute('r'));

    if (!Number.isInteger(idx) || idx > 10000) throw Error('Nomor baris tidak valid.');
    const values = [];
    for (const cell of nodes(row, 'c')) {
      const m = /^([A-Z])\d+$/.exec(cell.getAttribute('r'));
      if (!m) continue;
      const type = cell.getAttribute('t'),
        v = nodes(cell, 'v')[0]?.textContent ?? '';
      values[m[1].charCodeAt(0) - 65] =
        type === 'inlineStr' ? teks(cell) : type === 's' ? strings[Number(v)] : v;
    }
    if (privat) {
      if (values.some(Boolean) && !/\[CONTOH\]/i.test(values.join(' '))) rows.push(values);
      continue;
    }
    if (idx < 7) {
      if (idx === 5) metadata.pembaruan = values[9] || '';
      const id = values.join(' ').match(/NPSN\s*:?\s*(\d{8})\b/i);
      if (id) metadata.npsn.push(id[1]);
      if (metadata.npsn.some((x) => x !== '30100630')) throw Error('NPSN yang tercantum berbeda.');
    }
    if (idx === 1) rows[0] = [values[0]];
    else if (idx === 7) rows[6] = values.slice(0, 7);
    else if (Object.hasOwn(indikatorPublik, values[0]) && !/\[CONTOH\]/i.test(values.join(' ')))
      rows.push(values.slice(0, 7));
  }
  return { rows, metadata };
}
