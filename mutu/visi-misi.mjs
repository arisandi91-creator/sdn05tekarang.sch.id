// Kontrak teks publik visi dan misi; dipakai ulang oleh klien dan Worker.
function teks(nilai, batas, label) {
  if (typeof nilai !== 'string') throw Error(label + ' harus berupa teks.');
  const hasil = nilai.trim().normalize('NFC');
  if (!hasil || hasil.length > batas || /[<>\u0000-\u001f\u007f]/u.test(hasil))
    throw Error(label + ' tidak valid. Gunakan teks biasa, maksimal ' + batas + ' karakter.');
  return hasil;
}
export function validasiVisiMisi(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw Error('Periksa isian visi dan misi.');
  const visi = teks(data.visi, 2000, 'Visi');
  if (!Array.isArray(data.misi) || data.misi.length < 1 || data.misi.length > 20)
    throw Error('Isi 1–20 butir misi.');
  const misi = data.misi.map((x, i) => teks(x, 1000, 'Misi ke-' + (i + 1)));
  if (new Set(misi.map(x => x.toLocaleLowerCase('id'))).size !== misi.length)
    throw Error('Butir misi tidak boleh ganda.');
  return { visi, misi };
}
