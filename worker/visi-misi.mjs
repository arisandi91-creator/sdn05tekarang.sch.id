import { audit, MANAGE, VIEW } from './kendali.mjs';
import { validasiVisiMisi } from '../mutu/visi-misi.mjs';

// Aktor harus berasal dari sesi terverifikasi oleh router Worker.
const scope = 'mutu';
const objek = 'visi-misi';
const gagal = (error, kode) => ({ ok: false, error, ...(kode ? { kode } : {}) });
export async function bacaVisiMisiPublik(db) {
  const row = await db.prepare("SELECT versi,ms,isi FROM versi_data WHERE scope=? AND objek=? AND json_extract(isi,'$.terbit')=1 ORDER BY versi DESC LIMIT 1").bind(scope, objek).first();
  if (!row) return { ok: true, versi: 0, data: null };
  return { ok: true, versi: row.versi, ms: row.ms, data: validasiVisiMisi(JSON.parse(row.isi).data) };
}
export async function visiMisi(db, actor, b, digest) {
  if (!actor?.id || ![MANAGE, VIEW].includes(actor[scope]))
    return gagal('Akses Mutu tidak tersedia.');
  if (b.action === 'visi_misi_baca') {
    const row = await db.prepare('SELECT versi,ms,isi FROM versi_data WHERE scope=? AND objek=? ORDER BY versi DESC LIMIT 1').bind(scope, objek).first();
    const item = row ? JSON.parse(row.isi) : null;
    return { ok: true, versi: row?.versi ?? 0, ms: row?.ms ?? null, data: item ? validasiVisiMisi(item.data) : null, terbit: item?.terbit ?? false };
  }
  if (b.action !== 'visi_misi_simpan' || actor[scope] !== MANAGE)
    return gagal('Aksi atau izin tidak sesuai.');
  if (!Number.isSafeInteger(b.versi) || b.versi < 0 || b.versi >= Number.MAX_SAFE_INTEGER || typeof b.permintaan !== 'string' || !/^[-a-zA-Z0-9]{12,64}$/.test(b.permintaan) || typeof b.terbit !== 'boolean' || b.konfirmasi !== true)
    return gagal('Periksa versi dan konfirmasi.');
  let data;
  try { data = validasiVisiMisi(b.data); } catch (e) { return gagal(e.message); }
  const isi = JSON.stringify({ terbit: b.terbit, data }), now = Date.now();
  const guard = actor.superAdmin ? "EXISTS(SELECT 1 FROM super_sesi WHERE token=? AND scope='mutu' AND expires>?)" : "EXISTS(SELECT 1 FROM akun_sesi s JOIN akun_pegawai a ON a.id=s.id AND a.versi=s.versi JOIN master_pegawai p ON p.id=a.id JOIN personel_meta m ON m.id=a.id WHERE s.token=? AND s.scope='mutu' AND s.expires>? AND a.id=? AND a.mutu=1 AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA' AND m.kelompok IN ('pimpinan','guru','tendik'))";
  const args = actor.superAdmin ? [digest,now] : [digest,now,actor.id];
  const [result] = await db.batch([
    db.prepare('INSERT OR IGNORE INTO versi_data SELECT ?,?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope=? AND objek=?)=? AND '+guard).bind(scope, objek, b.versi + 1, now, actor.id, isi, b.permintaan, scope, objek, b.versi,...args),
    audit(db, actor, scope, b.terbit ? 'terbit_visi_misi' : 'simpan_draf_visi_misi', objek, 'berhasil', true)
  ]);
  if (!result.meta.changes) {
    const prev = await db.prepare('SELECT objek,versi,aktor,isi FROM versi_data WHERE scope=? AND permintaan=? AND '+guard).bind(scope, b.permintaan,...args).first();
    if (!prev || prev.objek !== objek || prev.versi !== b.versi + 1 || prev.aktor !== actor.id || prev.isi !== isi)
      return gagal('Versi telah berubah. Muat ulang sebelum menyimpan kembali.', 'KONFLIK_VERSI');
  }
  return { ok: true, versi: b.versi + 1, data, terbit: b.terbit };
}
