import { admin, audit } from './kendali.mjs';
import { validasiProfil } from '../belutmetik/profil-sekolah.mjs';

export async function bacaProfil(db) {
  const row = await db.prepare("SELECT versi,ms,isi FROM versi_data WHERE scope='profil' AND objek='sekolah' ORDER BY versi DESC LIMIT 1").first();
  return row ? { ok:true, versi:row.versi, ms:row.ms, data:validasiProfil(JSON.parse(row.isi)) } : { ok:true, versi:0, data:null };
}
export async function simpanProfil(db,b,digest) {
  if (!Number.isSafeInteger(b.versi) || b.versi<0 || b.versi>=Number.MAX_SAFE_INTEGER || typeof b.permintaan!=='string' || !/^[a-f0-9-]{36}$/.test(b.permintaan) || b.konfirmasi!==true)
    return {ok:false,error:'Periksa versi dan konfirmasi publikasi.'};
  let data;
  try { data=validasiProfil(b.data); } catch(e) { return {ok:false,error:e.message}; }
  const isi=JSON.stringify(data), now=Date.now();
  const [x]=await db.batch([
    db.prepare("INSERT OR IGNORE INTO versi_data SELECT 'profil','sekolah',?,?,'super',?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='profil' AND objek='sekolah')=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(b.versi+1,now,isi,b.permintaan,b.versi,digest,now),
    audit(db,admin,'admin','profil_terbit','sekolah','berhasil',true)
  ]);
  if(x.meta.changes) return {ok:true,versi:b.versi+1,data};
  const retry=await db.prepare("SELECT 1 FROM versi_data WHERE scope='profil' AND objek='sekolah' AND versi=? AND permintaan=? AND isi=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(b.versi+1,b.permintaan,isi,digest,now).first();
  return retry ? {ok:true,versi:b.versi+1,data} : {ok:false,kode:'KONFLIK_VERSI',error:'Profil atau sesi berubah. Muat ulang sebelum menyimpan.'};
}
