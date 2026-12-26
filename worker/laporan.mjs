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
      throw Error('Periksa tanggal, tahap, dan nominal.');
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
  if (b.action === 'laporan_riwayat') {
    const { results } = await db
      .prepare(
        "SELECT versi,ms,json_extract(isi,'$.terbit') terbit,json_extract(isi,'$.asal') asal FROM versi_data WHERE scope=? AND objek=? ORDER BY versi DESC LIMIT 30",
      )
      .bind(scope, objek)
      .all();
    return { ok: true, data: results };
  }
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
  let ringkasan, pemulihan;
  try {
    if (b.action === 'laporan_pulihkan') {
      if (!b.terbit || !Number.isSafeInteger(b.asal) || b.asal >= versi || b.asal < 1)
        return gagal('Pilih publikasi sebelumnya.');
      const pilih = async (v) =>
        JSON.parse(
          (
            await db
              .prepare('SELECT isi FROM versi_data WHERE scope=? AND objek=? AND versi=?')
              .bind(scope, objek, v)
              .first()
          ).isi,
        );
      const lama = await pilih(b.asal);
      if (!lama.terbit) return gagal('Versi privat tidak dapat dipulihkan ke portal.');
      ringkasan = (await pilih(versi)).ringkasan;
      pemulihan = { asal: b.asal, publik: lama.publik || lama.ringkasan };
    } else if (scope === 'bos') {
      const prior = await db
        .prepare("SELECT isi FROM versi_data WHERE scope='bos' AND objek=? AND versi=?")
        .bind(objek, versi)
        .first();
      const lama = prior ? JSON.parse(prior.isi).ringkasan : { tahun, sumber: b.sumber };
      if (!b.data?.hanyaPenerimaan) {
        ringkasan = siapkan(b);
        if (
          !b.data.bulanan.length ||
          lama.bulan?.some((x, i) => x.realisasi != null && ringkasan.bulan[i].realisasi == null)
        )
          return gagal('Bulan yang telah dilaporkan wajib disertakan.');
        if (lama.penerimaan && JSON.stringify(lama.penerimaan) !== JSON.stringify(ringkasan.penerimaan))
          return gagal('Koreksi penerimaan melalui formulir penerimaan.');
        const raw = new TextEncoder().encode(
          JSON.stringify(
            b.data.rkas.baris.map(({ kode, jenis, rekening, total, tahap1, tahap2 }) => [
              kode,
              jenis,
              rekening,
              total,
              tahap1,
              tahap2,
            ]),
          ),
        );
        const sidik = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', raw))).join('.');
        ringkasan.versiRkas = (lama.versiRkas || 0) + (lama.sidik === sidik ? 0 : 1);
        ringkasan.sidik = sidik;
      } else {
        if (b.terbit && lama.pagu == null) return gagal('Lengkapi RKAS sebelum publikasi.');
        ringkasan = { ...lama, penerimaan: penerimaanAktual(b.data.penerimaan, tahun) };
      }
    } else ringkasan = siapkan(b);
  } catch {
    return gagal('Validasi laporan gagal. Periksa identitas, periode, angka, dan kelengkapan.');
  }
  const isi = JSON.stringify({ terbit: b.terbit, ringkasan, ...pemulihan });
  const [x] = await db.batch([
    db
      .prepare(
        'INSERT OR IGNORE INTO versi_data SELECT ?,?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope=? AND objek=?)=?',
      )
      .bind(scope, objek, versi + 1, Date.now(), actor.id, isi, permintaan, scope, objek, versi),
    audit(
      db,
      actor,
      scope,
      pemulihan ? 'pulihkan_publikasi' : b.terbit ? 'terbit' : 'simpan_privat',
      objek,
      'berhasil',
      true,
    ),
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
      "SELECT scope,versi,ms,isi FROM versi_data v WHERE (scope='bos' OR (scope='mutu' AND objek GLOB '[0-9][0-9][0-9][0-9]')) AND versi=(SELECT MAX(w.versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek AND json_extract(w.isi,'$.terbit')=1) ORDER BY objek DESC LIMIT 30",
    )
    .all();
  return {
    ok: true,
    data: results.map(({ scope, versi, ms, isi }) => {
      const item = JSON.parse(isi),
        r = item.publik || item.ringkasan;
      const keys =
        scope === 'bos'
          ? ['sumber', 'pagu', 'versiRkas', 'realisasi', 'bulan', 'lengkap', 'sisa', 'penerimaan']
          : ['indikator', 'belumTersedia'];
      return { scope, versi, ms, tahun: r.tahun, ...Object.fromEntries(keys.map((k) => [k, r[k]])) };
    }),
  };
}
