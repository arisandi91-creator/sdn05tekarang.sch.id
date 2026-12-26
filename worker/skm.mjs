import { ikm, periodeWIB, standar, validNilai } from '../layanan/skm.mjs';
import { audit } from './kendali.mjs';
const gagal = (error) => ({ ok: false, error });
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
const aktif = (e) => e.SKM_AKTIF === '1' && !!e.TURNSTILE_SITEKEY && !!e.TURNSTILE_SECRET;
const ambang = (e) => Math.max(10, Number.isSafeInteger(Number(e.SKM_MINIMUM)) ? Number(e.SKM_MINIMUM) : 10);
export async function info(e) {
  if (!aktif(e)) return { ok: true, aktif: false, data: [] };
  const { results } = await e.DB.prepare(
    "SELECT objek,versi,ms,isi FROM versi_data WHERE scope='skm' ORDER BY objek DESC LIMIT 12",
  ).all();
  return {
    ok: true,
    aktif: true,
    sitekey: e.TURNSTILE_SITEKEY,
    data: results
      .map((x) => {
        const { jumlah, indeks, mutu, rata } = JSON.parse(x.isi);
        return { periode: x.objek, ms: x.ms, versi: x.versi, jumlah, indeks, mutu, rata };
      })
      .filter((x) => x.jumlah >= ambang(e)),
  };
}
export async function kirim(e, b, sha) {
  const { layanan, nilai, id, perangkat, saran = '' } = b;
  if (!aktif(e)) return gagal('Survei belum dibuka.');
  if (
    !Number.isInteger(layanan) ||
    layanan < 0 ||
    layanan >= standar.length ||
    !validNilai(nilai) ||
    !uuid(id) ||
    !uuid(perangkat) ||
    typeof saran !== 'string' ||
    saran.length > 1000 ||
    typeof b.turnstile !== 'string' ||
    !b.turnstile
  )
    return gagal('Periksa layanan, sembilan jawaban, dan verifikasi.');
  const cek = await (
    await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: b.turnstile }),
    })
  ).json();
  if (!cek.success || cek.hostname !== 'layanan.sdn05tekarang.sch.id' || cek.action !== 'skm_kirim')
    return gagal('Verifikasi gagal.');
  const now = Date.now(),
    periode = periodeWIB(now),
    device = await sha('skm/' + perangkat),
    data = JSON.stringify(nilai);
  const x = await e.DB.prepare(
    'INSERT OR IGNORE INTO respons_skm SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM respons_skm WHERE perangkat=? AND ms>? AND layanan=?)',
  )
    .bind(id, now, periode, layanan, data, saran.trim(), device, device, now - 600000, layanan)
    .run();
  if (
    x.meta.changes ||
    (await e.DB.prepare(
      'SELECT 1 FROM respons_skm WHERE id=? AND perangkat=? AND layanan=? AND nilai=? AND saran=?',
    )
      .bind(id, device, layanan, data, saran.trim())
      .first())
  )
    return { ok: true };
  return gagal('Respons baru saja diterima. Tunggu sebelum mengisi layanan yang sama.');
}
export async function rekap(e, actor, b) {
  const { periode } = b;
  if (
    !actor?.layanan ||
    b.scope !== 'layanan' ||
    typeof periode !== 'string' ||
    !/^20\d\d(-S[12])?$/.test(periode)
  )
    return gagal('Periksa hak akses dan periode.');
  const db = e.DB;
  if (b.action === 'skm_tindak') {
    const { versi, catatan, permintaan } = b;
    if (
      actor.layanan !== 1 ||
      !Number.isSafeInteger(versi) ||
      versi < 0 ||
      typeof catatan !== 'string' ||
      !catatan.trim() ||
      catatan.length > 1500 ||
      !uuid(permintaan)
    )
      return gagal('Periksa izin, catatan, dan versi.');
    const [x] = await db.batch([
      db
        .prepare(
          "INSERT OR IGNORE INTO versi_data SELECT 'skm_tindak',?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='skm_tindak' AND objek=?)=?",
        )
        .bind(periode, versi + 1, Date.now(), actor.id, catatan.trim(), permintaan, periode, versi),
      audit(db, actor, 'layanan', 'skm_tindak', periode, 'berhasil', true),
    ]);
    if (
      !x.meta.changes &&
      !(await db
        .prepare(
          "SELECT 1 FROM versi_data WHERE scope='skm_tindak' AND objek=? AND versi=? AND aktor=? AND permintaan=? AND isi=?",
        )
        .bind(periode, versi + 1, actor.id, permintaan, catatan.trim())
        .first())
    )
      return gagal('Catatan berubah. Muat ulang.');
    return { ok: true, versi: versi + 1 };
  }
  const { results } = await db
    .prepare('SELECT nilai,layanan FROM respons_skm WHERE periode IN (?,?) LIMIT 10001')
    .bind(periode.length === 4 ? periode + '-S1' : periode, periode.length === 4 ? periode + '-S2' : periode)
    .all();
  if (results.length > 10000) return gagal('Periode melebihi kapasitas laporan.');
  const rows = results.map((x) => ({ ...x, nilai: JSON.parse(x.nilai) }));
  const hasil = ikm(rows);
  const layak =
    aktif(e) &&
    periode.length === 7 &&
    periode < periodeWIB(Date.now()) &&
    !!hasil &&
    hasil.jumlah >= ambang(e);
  if (b.action === 'skm_rekap')
    return {
      ok: true,
      hasil,
      layak,
      tindak:
        (await db
          .prepare(
            "SELECT versi,isi FROM versi_data WHERE scope='skm_tindak' AND objek=? ORDER BY versi DESC LIMIT 1",
          )
          .bind(periode)
          .first()) || null,
      layanan: standar.map((s, i) => ({ nama: s[0], hasil: ikm(rows.filter((r) => r.layanan === i)) })),
    };
  if (!layak || actor.layanan !== 1)
    return gagal('Publikasi membutuhkan izin Pengelola dan semester selesai dengan cukup respons.');
  const { jumlah, indeks, mutu, rata } = hasil;
  const [r] = await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO versi_data VALUES('skm',?,1,?,?,?,?)")
      .bind(periode, Date.now(), actor.id, JSON.stringify({ jumlah, indeks, mutu, rata }), periode),
    audit(db, actor, 'layanan', 'terbit_skm', periode, 'berhasil', true),
  ]);
  return { ok: true, baru: !!r.meta.changes };
}
