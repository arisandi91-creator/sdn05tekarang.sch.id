// Kontrak data publik profil sekolah; visi/misi dan sesi bukan bagian kontrak.
const batas = { namaSekolah:160, subjudul:160, lokasiSingkat:200, npsn:8, jenjangStatus:160, nilaiAkreditasi:20, skPendirian:200, tahunBerdiri:80, infrastruktur:600, alamat:500, motto:2000 };
const sosial = {
  Facebook: ['facebook.com','www.facebook.com'],
  Instagram: ['instagram.com','www.instagram.com'],
  YouTube: ['youtube.com','www.youtube.com']
};
function teks(v, max, label) {
  if (typeof v !== 'string') throw Error(label + ' harus berupa teks.');
  const x = v.trim().normalize('NFC');
  if (!x || x.length > max || /[<>\u0000-\u001f\u007f]/u.test(x)) throw Error(label + ' tidak valid.');
  return x;
}
export function validasiProfil(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Profil sekolah tidak valid.');
  const out = {};
  for (const [k,max] of Object.entries(batas)) out[k] = teks(input[k],max,k);
  if (!/^\d{8}$/.test(out.npsn)) throw Error('NPSN harus terdiri atas delapan angka.');
  const raw = teks(input.koordinat,80,'Koordinat');
  if (!/^[-+]?\d+(?:\.\d+)?\s*,\s*[-+]?\d+(?:\.\d+)?$/.test(raw)) throw Error('Gunakan lintang dan bujur dalam angka desimal.');
  const [lat,lon] = raw.split(',').map(Number);
  if (Math.abs(lat)>90 || Math.abs(lon)>180) throw Error('Koordinat berada di luar batas.');
  out.koordinat = lat + ', ' + lon;
  const q = encodeURIComponent(lat + ',' + lon);
  out.linkMaps = 'https://www.google.com/maps/search/?api=1&query=' + q;
  out.embedMaps = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
  out.linkDapodik = 'https://dapo.kemendikdasmen.go.id/sekolah?npsn=' + out.npsn;
  for (const [platform,hosts] of Object.entries(sosial)) {
    const lk = 'link'+platform, hk = 'handle'+platform;
    if (input[lk] === '' && input[hk] === '') { out[lk]=''; out[hk]=''; continue; }
    let u;
    try { u = new URL(teks(input[lk],500,platform)); } catch { throw Error('Tautan '+platform+' tidak valid.'); }
    if (u.protocol !== 'https:' || !hosts.includes(u.hostname) || u.username || u.password || u.port || u.pathname === '/' || u.search || u.hash) throw Error('Gunakan tautan profil resmi '+platform+'.');
    const handle = teks(input[hk],100,'Nama akun '+platform);
    if (!/^@[a-zA-Z0-9._-]+$/.test(handle)) throw Error('Nama akun '+platform+' tidak valid.');
    out[lk] = u.href; out[hk] = handle;
  }
  if (!Array.isArray(input.sarpras) || input.sarpras.length > 100) throw Error('Daftar sarana dan prasarana tidak valid.');
  out.sarpras = input.sarpras.map(x => {
    if (!x || !Number.isSafeInteger(x.jumlah) || x.jumlah<0 || x.jumlah>100000) throw Error('Jumlah sarana dan prasarana tidak valid.');
    return { nama: teks(x.nama,100,'Nama sarana'), jumlah:x.jumlah, satuan:teks(x.satuan,40,'Satuan') };
  });
  if (new Set(out.sarpras.map(x=>x.nama.toLowerCase())).size !== out.sarpras.length) throw Error('Nama sarana dan prasarana tidak boleh ganda.');
  return out;
}
