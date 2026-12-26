// Nilai 1 mempertahankan izin tulis akun lama. Jangan membandingkan izin dengan >=.
export const NONE = 0,
  MANAGE = 1,
  VIEW = 2;
export const labels = ['Tidak Ada', 'Pengelola', 'Pemantau'];
export const adminOrigin = 'https://belutmetik.sdn05tekarang.sch.id';
export function permissions(input, old, roles) {
  const values = {};
  for (const key of roles) {
    const before = old?.[key] ?? NONE;
    const raw = Object.hasOwn(input, key) ? input[key] : before;
    // Checkbox dari antarmuka lama tidak boleh menaikkan Pemantau.
    const value = raw === true ? (before === VIEW ? VIEW : MANAGE) : raw === false ? NONE : raw;
    if (![NONE, VIEW, MANAGE].includes(value)) return null;
    values[key] = value;
  }
  return values;
}
export const schema = [
  'CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY, ms INTEGER NOT NULL, jenis TEXT NOT NULL, aktor TEXT NOT NULL, scope TEXT NOT NULL, aksi TEXT NOT NULL, objek TEXT NOT NULL, hasil TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS audit_scope ON audit_log(scope,ms)',
  'CREATE INDEX IF NOT EXISTS audit_aktor ON audit_log(aktor,ms)',
  'CREATE TABLE IF NOT EXISTS super_sesi(token TEXT PRIMARY KEY,scope TEXT NOT NULL,expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS super_pindah(kode TEXT PRIMARY KEY,asal TEXT NOT NULL,tujuan TEXT NOT NULL,fase TEXT NOT NULL,expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS admin_faktor(id INTEGER PRIMARY KEY CHECK(id=1),langkah INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS versi_data(scope TEXT NOT NULL, objek TEXT NOT NULL, versi INTEGER NOT NULL, ms INTEGER NOT NULL, aktor TEXT NOT NULL, isi TEXT NOT NULL, permintaan TEXT NOT NULL, PRIMARY KEY(scope,objek,versi), UNIQUE(scope,permintaan))',
  'CREATE TABLE IF NOT EXISTS respons_skm(id TEXT PRIMARY KEY, ms INTEGER NOT NULL, periode TEXT NOT NULL, layanan INTEGER NOT NULL, nilai TEXT NOT NULL, saran TEXT NOT NULL, perangkat TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS skm_periode ON respons_skm(periode)',
  'CREATE INDEX IF NOT EXISTS skm_ulang ON respons_skm(perangkat,ms)',
  ...['INSERT', 'UPDATE', 'DELETE'].map(
    (op) => `CREATE TRIGGER IF NOT EXISTS audit_akun_${op} AFTER ${op} ON akun_pegawai BEGIN
 INSERT INTO audit_log(ms,jenis,aktor,scope,aksi,objek,hasil) VALUES(unixepoch()*1000,'sistem','akun','admin','akun_${op}',${op === 'DELETE' ? 'OLD' : 'NEW'}.id,'berhasil'); END`,
  ),
  ...['INSERT', 'UPDATE', 'DELETE'].map(
    (op) =>
      `CREATE TRIGGER IF NOT EXISTS rahasia_${op} AFTER ${op} ON setelan WHEN ${op === 'DELETE' ? 'OLD' : 'NEW'}.k='pw' BEGIN DELETE FROM super_sesi; DELETE FROM super_pindah; END`,
  ),
  'CREATE TRIGGER IF NOT EXISTS cabut_pemulihan AFTER INSERT ON admin_reset_used BEGIN DELETE FROM super_sesi; DELETE FROM super_pindah; END',
];
export function audit(db, actor, scope, action, ref = '', result = 'berhasil', conditional = false) {
  return db
    .prepare(
      'INSERT INTO audit_log(ms,jenis,aktor,scope,aksi,objek,hasil) SELECT ?,?,?,?,?,?,?' +
        (conditional ? ' WHERE changes()=1' : ''),
    )
    .bind(Date.now(), actor.jenis, actor.id, scope, action, ref, result);
}
export const admin = { jenis: 'admin', id: 'super' };
export async function logs(db, b) {
  const where = [],
    args = [];
  for (const k of ['scope', 'aksi', 'aktor', 'hasil']) {
    if (typeof b[k] === 'string' && b[k]) {
      where.push(k + '=?');
      args.push(b[k].slice(0, 120));
    }
  }
  for (const [k, col] of [
    ['mulai', 'ms>=?'],
    ['akhir', 'ms<?'],
    ['sebelum', 'id<?'],
  ]) {
    if (Number.isSafeInteger(b[k])) {
      where.push(col);
      args.push(b[k]);
    }
  }
  return (
    await db
      .prepare(
        'SELECT * FROM audit_log' +
          (where.length ? ' WHERE ' + where.join(' AND ') : '') +
          ' ORDER BY id DESC LIMIT 25',
      )
      .bind(...args)
      .all()
  ).results;
}

// RFC 6238, HMAC-SHA1, interval 30 detik. Kunci dalam Base32, hanya di binding Worker.
export async function faktor(env, b, db) {
  if (
    !env.ADMIN_TOTP_SECRET ||
    !env.ADMIN_USERNAME ||
    b.username !== env.ADMIN_USERNAME ||
    !/^\d{6}$/.test(b.otp)
  )
    return false;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const chars = env.ADMIN_TOTP_SECRET.toUpperCase().replace(/=+$/, '');
  if (!/^[A-Z2-7]{32,}$/.test(chars)) return false;
  const bits = [...chars].map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0')).join('');
  const raw = Uint8Array.from(bits.match(/.{8}/g), (s) => parseInt(s, 2));
  const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const step = Math.floor(Date.now() / 30000);
  const counter = new DataView(new ArrayBuffer(8));
  counter.setBigUint64(0, BigInt(step));
  const sig = new DataView(await crypto.subtle.sign('HMAC', key, counter));
  const expected = String((sig.getUint32(sig.getUint8(19) & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
  if (expected !== b.otp) return false;
  const used = await db
    .prepare(
      'INSERT INTO admin_faktor VALUES(1,?) ON CONFLICT(id) DO UPDATE SET langkah=excluded.langkah WHERE langkah<excluded.langkah',
    )
    .bind(step)
    .run();
  return used.meta.changes === 1;
}
export async function pindahAdmin(db, asal, tujuan, digest, hash) {
  const table = asal === 'admin' ? 'admin_sessions' : 'super_sesi';
  const guard = asal === 'admin' ? '' : ' AND scope=?';
  const args = asal === 'admin' ? [digest] : [digest, asal];
  const now = Date.now();
  const result = await db.batch([
    db.prepare('DELETE FROM super_pindah WHERE expires<=?').bind(now),
    db
      .prepare(
        `INSERT INTO super_pindah SELECT ?,?,?,'verifikasi',? FROM ${table} WHERE token=?${guard} AND expires>?`,
      )
      .bind(hash, asal, tujuan, now + 300000, ...args, now),
    db.prepare(`DELETE FROM ${table} WHERE token=?${guard} AND changes()=1`).bind(...args),
    audit(db, admin, asal, 'pindah', tujuan, 'berhasil', true),
  ]);
  return result[2].meta.changes === 1;
}
export async function terbitAdmin(db, kode, hash, verifiedHash) {
  const now = Date.now();
  const result = await db.batch([
    db
      .prepare(
        "UPDATE super_pindah SET kode=?,fase='siap',expires=? WHERE kode=? AND fase='verifikasi' AND expires>? AND (SELECT v FROM setelan WHERE k='pw')=? AND NOT EXISTS(SELECT 1 FROM admin_reset_session WHERE expires>?) RETURNING tujuan",
      )
      .bind(hash, now + 60000, kode, now, verifiedHash, now),
    audit(db, admin, 'admin', 'verifikasi_pindah', '', 'berhasil', true),
  ]);
  return result[0].results?.[0]?.tujuan;
}
export async function ambilAdmin(db, scope, kode, digest) {
  const now = Date.now();
  const insert =
    scope === 'admin'
      ? 'INSERT INTO admin_sessions(token,expires) SELECT ?,?'
      : 'INSERT INTO super_sesi(token,expires,scope) SELECT ?,?,tujuan';
  const result = await db.batch([
    db
      .prepare(insert + " FROM super_pindah WHERE kode=? AND tujuan=? AND fase='siap' AND expires>?")
      .bind(digest, now + 8 * 3600000, kode, scope, now),
    db.prepare('DELETE FROM super_pindah WHERE kode=? AND changes()=1').bind(kode),
    audit(db, admin, scope, 'masuk', '', 'berhasil', true),
  ]);
  return result[0].meta.changes === 1;
}
