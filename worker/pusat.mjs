import { admin, audit } from './kendali.mjs';
const aplikasi = ['humas', 'layanan', 'esurat', 'bmd', 'bos', 'mutu'];
export async function pusat(db, b) {
  if (b.action === 'admin_sesi') {
    const { results } = await db
      .prepare(
        `SELECT a.id,p.Nama_Lengkap nama,count(*) jumlah,max(s.expires) akhir FROM akun_sesi s JOIN akun_pegawai a ON a.id=s.id AND a.versi=s.versi JOIN master_pegawai p ON p.id=a.id WHERE s.expires>? GROUP BY a.id,p.Nama_Lengkap ORDER BY nama LIMIT 200`,
      )
      .bind(Date.now())
      .all();
    return { ok: true, data: results };
  }
  if (b.action === 'admin_cabut_sesi') {
    if (typeof b.id !== 'string' || !b.id || b.konfirmasi !== true)
      return { ok: false, error: 'Periksa konfirmasi pencabutan.' };
    const [x] = await db.batch([
      db
        .prepare(
          'UPDATE akun_pegawai SET versi=? WHERE id=? AND (EXISTS(SELECT 1 FROM akun_sesi WHERE id=?) OR EXISTS(SELECT 1 FROM akun_pindah WHERE id=?))',
        )
        .bind(crypto.randomUUID(), b.id, b.id, b.id),
      audit(db, admin, 'admin', 'cabut_sesi', b.id, 'berhasil', true),
      db.prepare('DELETE FROM akun_sesi WHERE id=?').bind(b.id),
      db.prepare('DELETE FROM akun_pindah WHERE id=?').bind(b.id),
    ]);
    return { ok: true, berubah: !!x.meta.changes };
  }
  if (b.action === 'admin_cadangan_bmd') {
    if (b.konfirmasi !== true) return { ok: false, error: 'Konfirmasi ekspor privat diperlukan.' };
    const [settings, rows] = await db.batch([
      db.prepare("SELECT k,v FROM setelan WHERE k IN ('bmd_rev','bmd_ttd')"),
      db.prepare('SELECT isi FROM bmd_barang ORDER BY urut'),
      audit(db, admin, 'admin', 'ekspor_cadangan', 'bmd'),
    ]);
    const map = Object.fromEntries(settings.results.map((x) => [x.k, x.v]));
    return {
      ok: true,
      data: {
        format: 'sdn05-bmd-1',
        waktu: Date.now(),
        rev: Number(map.bmd_rev || 0),
        ttd: JSON.parse(map.bmd_ttd || '{}'),
        barang: rows.results.map((x) => JSON.parse(x.isi)),
      },
    };
  }
  if (b.action === 'admin_evaluasi') {
    const { scope, catatan, versi, permintaan, selesai } = b;
    if (
      !aplikasi.includes(scope) ||
      typeof catatan !== 'string' ||
      !catatan.trim() ||
      catatan.length > 1000 ||
      !Number.isSafeInteger(versi) ||
      versi < 0 ||
      typeof selesai !== 'boolean' ||
      typeof permintaan !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(permintaan)
    )
      return { ok: false, error: 'Periksa catatan dan versi.' };
    const isi = JSON.stringify({ catatan: catatan.trim(), selesai });
    const [x] = await db.batch([
      db
        .prepare(
          "INSERT OR IGNORE INTO versi_data SELECT 'evaluasi',?,?,?,'super',?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='evaluasi' AND objek=?)=?",
        )
        .bind(scope, versi + 1, Date.now(), isi, permintaan, scope, versi),
      audit(db, admin, 'admin', 'evaluasi', scope, 'berhasil', true),
    ]);
    if (
      x.meta.changes ||
      (await db
        .prepare(
          "SELECT 1 FROM versi_data WHERE scope='evaluasi' AND objek=? AND versi=? AND permintaan=? AND isi=?",
        )
        .bind(scope, versi + 1, permintaan, isi)
        .first())
    )
      return { ok: true };
    return { ok: false, error: 'Evaluasi berubah. Buka kembali menu Evaluasi.' };
  }
  const now = Date.now();
  const [summary, events, sessions, notes] = await db.batch([
    db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM akun_pegawai) akun,(SELECT COUNT(*) FROM admin_sessions WHERE expires>?) admin,
 EXISTS(SELECT 1 FROM setelan WHERE k='bmd_cadangan') cadangan,
 (SELECT COUNT(*) FROM pengaduan WHERE status='Diterima') aduan`,
      )
      .bind(now),
    db.prepare('SELECT scope,max(ms) ms FROM audit_log GROUP BY scope'),
    db
      .prepare(
        'SELECT scope,count(*) n FROM (SELECT scope FROM akun_sesi WHERE expires>? UNION ALL SELECT scope FROM super_sesi WHERE expires>?) GROUP BY scope',
      )
      .bind(now, now),
    db.prepare(
      "SELECT objek,versi,isi FROM versi_data v WHERE scope='evaluasi' AND versi=(SELECT MAX(versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek)",
    ),
  ]);
  return {
    ok: true,
    ...summary.results[0],
    aplikasi: aplikasi.map((scope) => {
      const note = notes.results.find((x) => x.objek === scope);
      return {
        scope,
        ms: events.results.find((x) => x.scope === scope)?.ms ?? null,
        sesi: sessions.results.find((x) => x.scope === scope)?.n ?? 0,
        versi: note?.versi ?? 0,
        ...JSON.parse(note?.isi ?? '{}'),
      };
    }),
  };
}
