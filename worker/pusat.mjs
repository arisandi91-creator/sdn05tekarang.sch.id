import { admin, audit } from './kendali.mjs';
const aplikasi = ['humas', 'layanan', 'esurat', 'bmd', 'bos', 'mutu'];
export async function pusat(db, b) {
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
