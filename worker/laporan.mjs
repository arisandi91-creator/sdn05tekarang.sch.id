import { audit } from './kendali.mjs';
import { validasiRkas } from '../bos/validasi-rkas.mjs';
import { rekapBelanja } from '../bos/validasi-rincian-belanja.mjs';
import { imporRapor } from '../mutu/impor-rapor.mjs';
const gagal = (error) => ({ ok: false, error });
const namaSekolah = 'SDN 05 Tekarang';
export function penerimaanAktual(rows, tahun) {
  if (!Array.isArray(rows) || rows.length > 100) throw Error('Periksa daftar pencairan.');
  const seen = new Set();
  let total = null;
  const rincian = rows.map(({ tanggal, tahap, nominal }) => {
    if (
      typeof tanggal !== 'string' ||
      !/^\d{4}-\d\d-\d\d$/.test(tanggal) ||
      Number(tanggal.slice(0, 4)) !== tahun ||
      !Number.isFinite(Date.parse(tanggal)) ||
      new Date(tanggal).toISOString().slice(0, 10) !== tanggal ||
      ![1, 2].includes(tahap) ||
      !Number.isSafeInteger(nominal) ||
      nominal <= 0
    )
      throw Error('Periksa tanggal, tahap dan nominal.');
    const key = [tanggal, tahap, nominal].join('/');
    if (seen.has(key)) throw Error('Pencairan ganda.');
    seen.add(key);
    total = (total ?? 0) + nominal;
    if (!Number.isSafeInteger(total)) throw Error('Jumlah terlalu besar.');
    return { tanggal, tahap, nominal };
  });
  return { total, rincian };
}
function siapkan(b) {
  const { scope, tahun, data } = b;
  if (scope === 'mutu') {
    const r = imporRapor(
      { '2. LAPORAN RAPOR': data.baris },
      { tahun, namaSekolah, konfirmasiIdentitas: data.konfirmasi === true },
    );
    const angka = ({ nilai, satuan }) => ({ nilai, satuan });
    return {
      tahun,
      indikator: r.indikator.map(({ kode, nama, sekarang, sebelumnya }) => ({
        kode,
        nama,
        sekarang: angka(sekarang),
        sebelumnya: angka(sebelumnya),
      })),
      belumTersedia: r.belumTersedia,
    };
  }
  const ident = { tahun, namaSekolah, npsn: '30100630', sumber: b.sumber };
  const r = validasiRkas(data.rkas, ident);
  const { bulan, realisasi, lengkap } = rekapBelanja(data.bulanan, ident);
  const pagu = r.belanja.total;
  if (realisasi > pagu) throw Error('Belanja melebihi pagu. Periksa revisi RKAS.');
  return {
    ...ident,
    pagu,
    bulan,
    lengkap,
    realisasi: data.bulanan.length ? realisasi : null,
    sisa: data.bulanan.length ? pagu - realisasi : null,
    penerimaan: penerimaanAktual(data.penerimaan, tahun),
  };
}
export async function laporan(db, actor, b) {
  const { scope, tahun, versi, permintaan } = b;
  if (
    !['mutu', 'bos'].includes(scope) ||
    !actor?.[scope] ||
    !Number.isInteger(tahun) ||
    tahun < 2022 ||
    tahun > 2100
  )
    return gagal('Akses atau tahun tidak valid.');
  if (scope === 'bos' && !['BOS Reguler', 'BOS Kinerja'].includes(b.sumber))
    return gagal('Periksa sumber dana.');
  const objek = scope === 'bos' ? tahun + '/' + b.sumber : String(tahun);
  const baca = async () =>
    await db
      .prepare('SELECT versi,ms,isi FROM versi_data WHERE scope=? AND objek=? ORDER BY versi DESC LIMIT 1')
      .bind(scope, objek)
      .first();
  if (b.action === 'laporan_baca') {
    const x = await baca();
    return { ok: true, versi: x?.versi ?? 0, ms: x?.ms, ringkasan: x ? JSON.parse(x.isi).ringkasan : null };
  }
  if (
    actor[scope] !== 1 ||
    !Number.isSafeInteger(versi) ||
    versi < 0 ||
    typeof permintaan !== 'string' ||
    !/^[-a-zA-Z0-9]{12,64}$/.test(permintaan) ||
    typeof b.terbit !== 'boolean'
  )
    return gagal('Periksa izin dan versi.');
  let ringkasan;
  try {
    if (scope === 'bos' && b.data?.hanyaPenerimaan === true) {
      const prior = await db
        .prepare("SELECT isi FROM versi_data WHERE scope='bos' AND objek=? AND versi=?")
        .bind(objek, versi)
        .first();
      const lama = prior ? JSON.parse(prior.isi).ringkasan : { tahun, sumber: b.sumber };
      if (b.terbit && lama.pagu == null) return gagal('Lengkapi RKAS sebelum publikasi.');
      ringkasan = { ...lama, penerimaan: penerimaanAktual(b.data.penerimaan, tahun) };
    } else ringkasan = siapkan(b);
  } catch {
    return gagal('Validasi laporan gagal. Periksa identitas, periode, angka dan kelengkapan.');
  }
  const isi = JSON.stringify({ terbit: b.terbit, ringkasan });
  const [x] = await db.batch([
    db
      .prepare(
        'INSERT OR IGNORE INTO versi_data SELECT ?,?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope=? AND objek=?)=?',
      )
      .bind(scope, objek, versi + 1, Date.now(), actor.id, isi, permintaan, scope, objek, versi),
    audit(db, actor, scope, b.terbit ? 'terbit' : 'simpan_privat', objek, 'berhasil', true),
  ]);
  if (!x.meta.changes) {
    const prev = await db
      .prepare('SELECT objek,versi,aktor,isi FROM versi_data WHERE scope=? AND permintaan=?')
      .bind(scope, permintaan)
      .first();
    if (
      !prev ||
      prev.objek !== objek ||
      prev.versi !== versi + 1 ||
      prev.aktor !== actor.id ||
      prev.isi !== isi
    )
      return gagal('Konflik versi atau permintaan. Muat ulang.');
  }
  return { ok: true, versi: versi + 1, ringkasan };
}
export async function publik(db) {
  const { results } = await db
    .prepare(
      "SELECT scope,versi,ms,isi FROM versi_data v WHERE scope IN ('bos','mutu') AND versi=(SELECT MAX(w.versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek AND json_extract(w.isi,'$.terbit')=1) ORDER BY objek DESC LIMIT 30",
    )
    .all();
  return {
    ok: true,
    data: results.map(({ scope, versi, ms, isi }) => ({ scope, versi, ms, ...JSON.parse(isi).ringkasan })),
  };
}
