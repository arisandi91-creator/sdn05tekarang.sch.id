import {catatAgenda} from './agenda.mjs';
import {info,kirim,rekap} from './skm.mjs';
import {redaksi} from './redaksi.mjs';
import {pusat} from './pusat.mjs';
import {bacaTema,simpanTema,cssPublik} from './tema.mjs';
import {laporan,publik} from './laporan.mjs';
import {visiMisi,bacaVisiMisiPublik} from './visi-misi.mjs';
import {bacaProfil,simpanProfil} from './profil-sekolah.mjs';
import {schema,permissions,labels,audit,admin,adminOrigin,logs,pindahAdmin,terbitAdmin,ambilAdmin} from './kendali.mjs';
const kesiapanDB = new WeakMap();
export default {fetch(req,env){return aplikasi(env).fetch(req,env)}};
function aplikasi(env){
const db=env.DB;
const tujuanURL=k=>k==='admin'?adminOrigin+'/':aplikasiTerpercaya[roleScope(k)]+(k==='layanan'?'petugas.html':'');
const opsiSuper=()=>['admin',...Object.keys(scopePegawai)].map(k=>({kode:k==='admin'?k:roleScope(k),nama:k==='admin'?'Belutmetik':k==='esurat'?'Surat':k.toUpperCase(),url:tujuanURL(k)}));
const K = {
  buku_tamu: 'nama nip jabatan asal permasalahan saran tanda_tangan keterangan',
  btk: 'nama nip jabatan asal maksud temuan tindak_lanjut tanda_tangan keterangan',
  btkp: 'nama nip jabatan asal maksud temuan tindak_lanjut tanda_tangan keterangan',
  pengaduan: 'tiket kategori nama kontak isi anonim status tanggapan updated_at',
  survei: 'triwulan tahun jenis_kelamin pendidikan pekerjaan jenis_layanan u1 u2 u3 u4 u5 u6 u7 u8 u9 saran',
  berita: 'tanggal judul kategori ringkasan isi gambar penulis status',
  pengumuman: 'judul isi tanggal batas status sifat',
  kalender: 'judul tanggal_mulai tanggal_selesai kategori keterangan'
};
const NAMA = { es_pegawai: 'master_pegawai', es_kamus: 'kamus_kode', es_atur: 'pengaturan_sistem', es_keluar: 'agenda_surat_keluar', es_masuk: 'agenda_surat_masuk', es_arsip: 'arsip_digital' };
const KOLOM_ES = {
  es_pegawai: 'ID_PTK Nama_Lengkap NIP_NUPTK Pangkat_Golongan Jabatan Status_Aktif',
  es_kamus: 'Kode_Jenis Nama_Jenis_Surat Kode_Klasifikasi Kategori_Form ID_Template_Docs Keterangan_Aturan Aktif',
  es_atur: 'Key Value',
  es_keluar: 'No_Urut Nomor_Surat Kode_Klasifikasi Tanggal_Surat Jenis_Surat Tujuan_Penerima Perihal Penandatangan Link_PDF Link_Docs Status_Kode Timestamp cek',
  es_masuk: 'No_Agenda Tanggal_Diterima Nomor_Surat_Asal Tanggal_Surat_Asal Instansi_Pengirim Perihal Disposisi Status_Tindak_Lanjut Link_File_Arsip Timestamp',
  es_arsip: 'Kode_Arsip Tahun Kategori Judul_Dokumen Keterangan Link_File Waktu_Input'
};
const tabelD1 = t => NAMA[t] || t;
const kolomD1 = t => ['id', ...(KOLOM_ES[t] || 'created_at ' + K[t]).split(' ')];
const sisipBaris = (t, r, akhiran = '', guard = '', args = []) => {
  const k = kolomD1(t);
  return db.prepare(`INSERT ${akhiran === 'abaikan' ? 'OR IGNORE ' : ''}INTO "${tabelD1(t)}" (${k.map(x => `"${x}"`)}) ${guard ? 'SELECT ' + k.map(() => '?').join(',') + ' WHERE ' + guard : 'VALUES (' + k.map(() => '?').join(',') + ')'}${akhiran === 'timpa' ? ' ON CONFLICT (id) DO UPDATE SET ' + k.slice(1).map(x => `"${x}" = excluded."${x}"`) : ''}`)
    .bind(...k.map(x => String(r[x] ?? '')), ...args);
};
const hapusBaris = (t, id) => run(`DELETE FROM "${tabelD1(t)}" WHERE id = ?`, id);
// membuat tabel terpisah dan memindahkan isi tabel "data" lama satu kali
async function siapkan() {
  const semuaTabel = [...Object.keys(K), ...Object.keys(KOLOM_ES)];
  await db.batch([
    ...semuaTabel.map(t => `CREATE TABLE IF NOT EXISTS "${tabelD1(t)}" (urut INTEGER PRIMARY KEY, id TEXT UNIQUE, ${kolomD1(t).slice(1).map(x => `"${x}" TEXT`)})`),
    'CREATE TABLE IF NOT EXISTS personel_dapodik (id TEXT PRIMARY KEY, nip TEXT, nuptk TEXT, status TEXT)',
    'CREATE TABLE IF NOT EXISTS personel_nama (id TEXT PRIMARY KEY, nama TEXT NOT NULL, depan TEXT NOT NULL, belakang TEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS personel_meta (id TEXT PRIMARY KEY, kelompok TEXT, foto TEXT, tugas TEXT, urutan INTEGER, publik INTEGER, sumber TEXT)',
    'CREATE TABLE IF NOT EXISTS slider (id TEXT PRIMARY KEY, judul TEXT, gambar TEXT, urutan INTEGER, aktif INTEGER)',
    'CREATE TABLE IF NOT EXISTS gambar (id TEXT PRIMARY KEY, isi TEXT)',
    'CREATE TABLE IF NOT EXISTS setelan (k TEXT PRIMARY KEY, v TEXT)',
    'CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS admin_reset_used (digest TEXT PRIMARY KEY)',
    'CREATE TABLE IF NOT EXISTS admin_reset_session (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS akun_pegawai (id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, hash TEXT NOT NULL, versi TEXT NOT NULL, surat INTEGER NOT NULL DEFAULT 0, bmd INTEGER NOT NULL DEFAULT 0)',
    'CREATE TABLE IF NOT EXISTS akun_sesi (token TEXT PRIMARY KEY, id TEXT NOT NULL, scope TEXT NOT NULL, versi TEXT NOT NULL, expires INTEGER NOT NULL)',
    'CREATE INDEX IF NOT EXISTS akun_sesi_id ON akun_sesi(id)',
    'CREATE TABLE IF NOT EXISTS akun_pindah (kode TEXT PRIMARY KEY,id TEXT NOT NULL,scope TEXT NOT NULL,versi TEXT NOT NULL,expires INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS admin_attempts (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)',
    'CREATE TABLE IF NOT EXISTS agenda_permintaan(permintaan TEXT PRIMARY KEY,sidik TEXT NOT NULL,id TEXT NOT NULL)',
    ...schema,
    'CREATE TABLE IF NOT EXISTS link (id INTEGER PRIMARY KEY, nama TEXT, url TEXT, publik INTEGER NOT NULL DEFAULT 1)',
    `CREATE VIEW IF NOT EXISTS rekap_skm AS SELECT tahun, triwulan, COUNT(*) AS responden, ROUND((${[1,2,3,4,5,6,7,8,9].map(i => `AVG(u${i})`).join('+')})/9*25, 2) AS ikm FROM survei GROUP BY tahun, triwulan`
  ].map(q => db.prepare(q)));
  // kolom baru untuk tabel yang sudah terlanjur dibuat
  await run('ALTER TABLE pengumuman ADD COLUMN sifat TEXT').catch(() => {});
  await run('ALTER TABLE pengumuman ADD COLUMN batas TEXT').catch(() => {});
  await run('ALTER TABLE akun_pegawai ADD COLUMN username TEXT').catch(() => {});
  const kolomAkun=await semua('PRAGMA table_info(akun_pegawai)');
  for(const role of ['humas','bos','mutu','layanan']) if(!kolomAkun.some(c=>c.name===role)) {
    try { await run('ALTER TABLE akun_pegawai ADD COLUMN '+role+' INTEGER NOT NULL DEFAULT 0'); }
    catch(err) { if(!(await semua('PRAGMA table_info(akun_pegawai)')).some(c=>c.name===role)) throw err; }
  }
  await run('CREATE UNIQUE INDEX IF NOT EXISTS akun_username ON akun_pegawai(username COLLATE NOCASE) WHERE username IS NOT NULL');
  await run('ALTER TABLE link ADD COLUMN publik INTEGER NOT NULL DEFAULT 1').catch(() => {});
  if (!(await semua("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'data'")).length) return;
  const lama = await semua('SELECT tabel, id, isi FROM data ORDER BY urut');
  await db.batch([
    ...lama.filter(x => semuaTabel.includes(x.tabel)).map(x => sisipBaris(x.tabel, { ...JSON.parse(x.isi), id: x.id }, 'abaikan')),
    db.prepare('ALTER TABLE data RENAME TO data_cadangan')
  ]);
}
// Satu inisialisasi struktur per isolate dan binding D1; kegagalan dapat dicoba ulang.

function pastikanStruktur(binding) {
  let siap = kesiapanDB.get(binding);
  if (!siap) {
    siap = siapkan().catch(err => {
      kesiapanDB.delete(binding);
      throw err;
    });
    kesiapanDB.set(binding, siap);
  }
  return siap;
}
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
const out = (d, status = 200) => Response.json(d, { status, headers: { ...H, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const gagal = e => ({ ok: false, error: e });
const waktu = () => new Date(Date.now() + 7 * 36e5).toISOString().replace(/^(\d+)-(\d+)-(\d+)T([\d:]+).*/, '$3/$2/$1 $4 WIB');
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');


const run = (s, ...a) => db.prepare(s).bind(...a).run();
const semua = async (s, ...a) => (await db.prepare(s).bind(...a).all()).results;
const setelan = async k => (await semua('SELECT v FROM setelan WHERE k = ?', k))[0]?.v;
const simpanSetelan = (k, v) => run('INSERT OR REPLACE INTO setelan VALUES (?, ?)', k, v);
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
async function hashSandi(pw, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return ['pbkdf2', salt, hex(new Uint8Array(bits))].join(':');
}
const scopePegawai=Object.freeze({humas:'humas',esurat:'surat',bmd:'bmd',bos:'bos',mutu:'mutu',layanan:'layanan'});
// Scope publik surat menggunakan namespace sesi lama agar token dan kode pindah tetap berlaku.
const scopeSesi=s=>s==='surat'?'esurat':s;
const roleScope=s=>typeof s==='string'&&Object.hasOwn(scopePegawai,scopeSesi(s))?scopePegawai[scopeSesi(s)]:null;
const aplikasiTerpercaya=Object.freeze({humas:'https://humas.sdn05tekarang.sch.id/',surat:'https://surat.sdn05tekarang.sch.id/',bmd:'https://bmd.sdn05tekarang.sch.id/',bos:'https://bos.sdn05tekarang.sch.id/',mutu:'https://mutu.sdn05tekarang.sch.id/',layanan:'https://layanan.sdn05tekarang.sch.id/'});
function kodeAplikasi(url){try{const u=new URL(url);return Object.keys(aplikasiTerpercaya).find(k=>u.href===aplikasiTerpercaya[k])||'';}catch{return '';}}
async function daftarAplikasi(){return (await semua('SELECT id,nama,url,publik FROM link ORDER BY id')).map(x=>({...x,kode:kodeAplikasi(x.url)}));}
async function aplikasiAkun(){
 return Object.keys(aplikasiTerpercaya).map(k=>({kode:k,nama:({surat:'Surat',bmd:'BMD',bos:'BOS',humas:'Humas',mutu:'Mutu',layanan:'Pelayanan Publik'})[k],url:tujuanURL(scopeSesi(k))}));
}
const dataAkunSQL="SELECT p.id,p.Nama_Lengkap AS nama,p.Jabatan AS jabatan,p.NIP_NUPTK AS identitas,m.foto,m.kelompok,d.nip,d.nuptk FROM master_pegawai p JOIN personel_meta m ON m.id=p.id LEFT JOIN personel_dapodik d ON d.id=p.id WHERE m.kelompok IN ('pimpinan','guru','tendik') AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA'";
const identitasAkun=p=>[p.nip,p.nuptk,p.identitas].map(x=>String(x||'').trim()).find(x=>/^\d{18}$|^\d{16}$/.test(x))||'';
const normalUsername=v=>String(v??'').trim().toLowerCase();
const validUsername=v=>/^[a-z][a-z0-9._-]{2,29}$/.test(v);
async function pegawaiAkun(id){return (await semua(dataAkunSQL+' AND p.id=?',id))[0];}
async function akunPribadi(token,scope){
 if(!roleScope(scope)||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;
 const role=roleScope(scope);
 const digest=await sha('pegawai:'+scope+':'+token);
 if((await semua('SELECT 1 FROM super_sesi WHERE token=? AND scope=? AND expires>?',digest,scope,Date.now())).length)
   return {...admin,superAdmin:true,[role]:1,personel:{nama:'Super Admin'}};
 const a=(await semua("SELECT a.* FROM akun_sesi s JOIN akun_pegawai a ON a.id=s.id AND a.versi=s.versi WHERE s.token=? AND s.scope=? AND s.expires>? AND a."+role+" IN (1,2)",await sha('pegawai:'+scope+':'+token),scope,Date.now()))[0];
 if(!a)return null;
 const p=await pegawaiAkun(a.id);
 return p&&(identitasAkun(p)||'pegawai:'+p.id)===a.login?{...a,jenis:'pegawai',personel:p}:null;
}
async function sesiPegawai(a,scope){
 const token=hex(crypto.getRandomValues(new Uint8Array(32)));
 await run('DELETE FROM akun_sesi WHERE expires<=?',Date.now());
 const result=await db.batch([
  db.prepare('INSERT INTO akun_sesi(token,id,scope,versi,expires) SELECT ?,id,?,versi,? FROM akun_pegawai WHERE id=? AND versi=? AND '+roleScope(scope)+' IN (1,2)').bind(await sha('pegawai:'+scope+':'+token),scope,Date.now()+8*3600000,a.id,a.versi),
  audit(db,{jenis:'pegawai',id:a.id},scope,'masuk','','berhasil',true)
 ]);
 if(!result[0].meta.changes)throw Error('Akun berubah.');
 return token;
}
async function sesiValid(token, scope = 'admin') {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return false;
  if (scope !== 'admin') return !!(await akunPribadi(token,scope));
  const row = (await semua('SELECT expires FROM admin_sessions WHERE token = ?', await sha(token)))[0];
  return !!row && row.expires > Date.now();
}
async function sesiBaru(verifiedHash) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await run('DELETE FROM admin_sessions WHERE expires <= ?', Date.now());
  const [hasil]=await db.batch([db.prepare('INSERT INTO admin_sessions (token, expires) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM admin_reset_session WHERE expires>?) AND COALESCE((SELECT v FROM setelan WHERE k=\'pw\'),\'\')=?').bind(await sha(token), Date.now() + 8 * 3600000,Date.now(),verifiedHash||''),audit(db,admin,'admin','masuk','','berhasil',true)]);
  if(!hasil.meta?.changes)throw Error('Pemulihan admin sedang berlangsung.');
  return token;
}
async function cekSandi(pw) {
  if (typeof pw !== 'string' || !pw || pw.length > 1024) return false;
  const pending=await semua('SELECT token FROM admin_reset_session WHERE expires>? LIMIT 1',Date.now());
  if(pending.length)return false;
  const h = await setelan('pw');
  if (!h) return pw === env.ADMIN_KEY;
  if (h.startsWith('pbkdf2:')) return h === await hashSandi(pw, h.split(':')[1]);
  return h === await sha(pw);
}

// Pemulihan hanya melalui secret yang dipasang pemilik Cloudflare, bukan sesi admin.
function resetKeyAktif(key){return typeof key==='string'&&key!=='DISABLED'&&key.length>=12&&key.length<=1024&&key.trim()===key;}
async function resetAdminMulai(binding,key,password,ip){
  if(!resetKeyAktif(key)||typeof password!=='string'||password!==key)return null;
  const digest=await sha('admin-reset-key:'+key);
  if((await binding.prepare('SELECT digest FROM admin_reset_used WHERE digest=?').bind(digest).all()).results.length)return null;
  const token=hex(crypto.getRandomValues(new Uint8Array(32))),hash=await sha('admin-reset-session:'+token),now=Date.now();
  // Klaim satu kali dan sesi khusus dalam satu transaksi. Token sesi biasa tidak pernah dibuat.
  const result=await binding.batch([
    binding.prepare('INSERT INTO admin_reset_used(digest) VALUES(?)').bind(digest),
    binding.prepare('DELETE FROM admin_reset_session'),
    binding.prepare('DELETE FROM admin_sessions'),
    binding.prepare('INSERT INTO admin_reset_session(token,expires) VALUES(?,?)').bind(hash,now+900000),
    binding.prepare('DELETE FROM admin_attempts WHERE ip=?').bind(ip)
  ]);
  if(!result[0].meta?.changes)throw Error('Pemulihan tidak tersedia.');
  return token;
}
async function resetAdminSelesai(binding,key,b){
  if(typeof b.token!=='string'||!/^[a-f0-9]{64}$/.test(b.token))return gagal('Sesi pemulihan berakhir. Buat kunci pemulihan baru.');
  const p=b.password_baru;
  if(typeof p!=='string'||p.length<8||p.length>1024||p.trim()!==p||p!==b.konfirmasi||p===key)return gagal('Kata sandi baru minimal 8 karakter, berbeda dari kunci sementara, dan konfirmasi harus sama.');
  const hash=await sha('admin-reset-session:'+b.token),now=Date.now();
  const valid=(await binding.prepare('SELECT token FROM admin_reset_session WHERE token=? AND expires>?').bind(hash,now).all()).results.length;
  if(!valid)return gagal('Sesi pemulihan berakhir. Buat kunci pemulihan baru.');
  const passwordHash=await hashSandi(p);
  const guard='EXISTS(SELECT 1 FROM admin_reset_session WHERE token=? AND expires>?)';
  const akhir=Date.now();
  const result=await binding.batch([
    binding.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'pw',? WHERE "+guard).bind(passwordHash,hash,akhir),
    binding.prepare('DELETE FROM admin_sessions WHERE '+guard).bind(hash,akhir),
    binding.prepare('DELETE FROM admin_reset_session WHERE token=? AND expires>?').bind(hash,akhir)
  ]);
  if(!result[0].meta?.changes)return gagal('Sesi pemulihan berakhir. Buat kunci pemulihan baru.');
  return {ok:true};
}

const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t,id) => {
  if(typeof id!=='string'||(!Object.hasOwn(K,t)&&!Object.hasOwn(KOLOM_ES,t)))return;
  const row=(await semua(`SELECT * FROM "${tabelD1(t)}" WHERE id=?`,id))[0];
  if(!row)return;
  delete row.urut;
  return Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v??'']));
};
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function fotoR2(v, asal, folder) {
  const m = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(v);
  if (!m || v.length > 1400000) throw Error('Foto tidak valid atau terlalu besar.');
  const bytes = Uint8Array.from(atob(m[2]), c=>c.charCodeAt(0));
  const valid = m[1]==='webp' ? String.fromCharCode(...bytes.slice(0,4))==='RIFF' && String.fromCharCode(...bytes.slice(8,12))==='WEBP' : m[1]==='jpeg' ? bytes[0]===255 && bytes[1]===216 : bytes[0]===137 && bytes[1]===80 && bytes[2]===78 && bytes[3]===71;
  if (!valid) throw Error('Format foto tidak valid.');
  const key=folder+'/'+crypto.randomUUID()+'.'+m[1];
  await env.MEDIA.put(key,bytes,{httpMetadata:{contentType:'image/'+m[1]}});
  return asal+'/?media='+encodeURIComponent(key);
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}


async function rencanaDapodik(data){
  const people=data?.people,stats=data?.stats;
  if(!Array.isArray(people)||people.length<1||people.length>250||!stats||!['l','p','rombel'].every(k=>Number.isInteger(stats[k])&&stats[k]>=(k==='rombel'?1:0)&&stats[k]<=10000))throw Error('Data impor tidak valid.');
  const old=await semua("SELECT p.*,m.kelompok,m.foto,m.tugas,m.urutan,m.publik,m.sumber,n.nama AS nama_asli,n.depan,n.belakang,d.nip,d.nuptk FROM master_pegawai p LEFT JOIN personel_meta m ON p.id=m.id LEFT JOIN personel_nama n ON p.id=n.id LEFT JOIN personel_dapodik d ON p.id=d.id");
  const norm=v=>String(v||'').trim().replace(/\s+/g,' ').toUpperCase();
  const idval=v=>/^\d{10,18}$/.test(v||'')?v:'';
  const seen=new Set(),matched=new Set(),plan=[];
  for(const x of people){
    const nama=String(x.nama||'').trim(),nip=idval(x.nip),nuptk=idval(x.nuptk);
    if(!nama||nama.length>160||!['pimpinan','guru','tendik'].includes(x.kelompok)||seen.has(norm(nama)))throw Error('Nama atau kelompok personel tidak valid/ganda.');
    seen.add(norm(nama));
    const hits=old.filter(o=>!['komite','ekstra'].includes(o.kelompok)&&((nip&&(o.nip===nip||o.NIP_NUPTK===nip))||(nuptk&&(o.nuptk===nuptk||o.NIP_NUPTK===nuptk))||norm(o.nama_asli||o.Nama_Lengkap)===norm(nama)));
    if(hits.length>1||(hits[0]&&matched.has(hits[0].id)))throw Error('Pencocokan ganda: '+nama);
    const o=hits[0];
    if(o&&((nip&&o.nip&&nip!==o.nip)||(nuptk&&o.nuptk&&nuptk!==o.nuptk)))throw Error('Identitas berbeda: '+nama);
    if(o)matched.add(o.id);
    plan.push({x:{nama,nip,nuptk,kelompok:x.kelompok,jabatan:String(x.jabatan||'').slice(0,160),pangkat:String(x.pangkat||'').slice(0,80),status:String(x.status||'').slice(0,80),tugas:String(x.tugas||'').slice(0,160)},o});
  }
  return {plan,legacy:old.filter(o=>!o.kelompok&&!matched.has(o.id)),stats:{l:stats.l,p:stats.p,rombel:stats.rombel,periode:String(stats.periode||'').slice(0,10)}};
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') {
    const kini=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Pontianak',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    return {ok:true,data:(await baris('pengumuman')).filter(r=>r.status==='Terbit'&&r.tanggal<=kini&&(!r.batas||r.batas>=kini)).sort((x,y)=>y.tanggal.localeCompare(x.tanggal))};
  }
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'personel_list') {
    const rows=await semua("SELECT p.Nama_Lengkap AS nama,p.Jabatan AS jabatan,m.kelompok,m.foto,m.tugas FROM master_pegawai p JOIN personel_meta m ON p.id=m.id WHERE m.publik=1 AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA' ORDER BY CASE WHEN m.urutan IS NULL OR m.urutan=99 THEN 999999 ELSE m.urutan END,p.Nama_Lengkap COLLATE NOCASE,p.id");
    return {ok:true,data:rows,siap:!!(await setelan('personel_siap')),stats:JSON.parse(await setelan('dapodik_stat')||'null')};
  }
  if (a === 'slider_list') return {ok:true,data:await semua('SELECT id,judul,gambar,urutan FROM slider WHERE aktif=1 ORDER BY urutan,id LIMIT 5')};
  if (!await sesiValid(b.password)) return gagal('Sesi login tidak berlaku. Silakan masuk kembali.');
  if(['admin_pusat','admin_evaluasi','admin_cadangan_bmd','admin_sesi','admin_cabut_sesi'].includes(a))return pusat(db,b);
  if(a==='admin_profil_baca')return bacaProfil(db);
  if(a==='admin_profil_simpan')return simpanProfil(db,b,await sha(b.password));
  if(a==='admin_tema_baca')return bacaTema(db,b.scope);
  if(a==='admin_tema_simpan')return simpanTema(db,b,await sha(b.password));
  if(a==='admin_log')return {ok:true,data:await logs(db,b)};
  if(a==='admin_aplikasi_list')return {ok:true,data:await daftarAplikasi()};
  if(a==='admin_aplikasi_simpan'){
    const daftar=b.data;if(!Array.isArray(daftar)||!daftar.length||daftar.length>30)return gagal('Daftar aplikasi tidak valid.');
    const rows=[];for(const x of daftar){const nama=String(x.nama||'').trim();let u;try{u=new URL(String(x.url||''));}catch{return gagal('Alamat aplikasi tidak valid.');}if(!nama||nama.length>120||u.protocol!=='https:'||u.username||u.password||u.href.length>1000)return gagal('Nama dan alamat HTTPS wajib diisi.');rows.push({nama,url:u.href,publik:x.publik===true?1:0,kode:kodeAplikasi(u.href)});}
    if(new Set(rows.map(x=>x.url)).size!==rows.length)return gagal('Alamat aplikasi tidak boleh ganda.');
    if(!['surat','bmd'].every(k=>rows.some(x=>x.kode===k)))return gagal('Kelola Surat dan Kelola BMD harus tetap terdaftar karena digunakan untuk hak akses.');
    await db.batch([db.prepare('DELETE FROM link'),...rows.map(x=>db.prepare('INSERT INTO link(nama,url,publik) VALUES(?,?,?)').bind(x.nama,x.url,x.publik))]);return {ok:true};
  }
  const versiAkunAdmin=x=>x?sha(JSON.stringify([x.versi,x.username??null])):null;
  const konflikAkun=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Akun telah berubah. Muat ulang daftar akun sebelum menyimpan kembali.'});
  if(a==='admin_akun_list'){
    const pegawai=await semua(dataAkunSQL+' ORDER BY p.Nama_Lengkap');
    const akun=await semua('SELECT id,login,username,surat,bmd,bos,mutu,layanan,humas,versi FROM akun_pegawai'),byId=new Map(akun.map(x=>[x.id,x]));
    return {ok:true,aplikasi:await aplikasiAkun(),data:await Promise.all(pegawai.map(async p=>{const x=byId.get(p.id),{versi,...akun}=x||{};return {id:p.id,nama:p.nama,jabatan:p.jabatan,login:identitasAkun(p),versiData:await versiAkunAdmin(x),akun:x?akun:null};}))};
  }
  if(a==='admin_akun_simpan'){
    const p=await pegawaiAkun(String(b.id||''));if(!p)return gagal('Personel aktif tidak ditemukan.');
    const login=identitasAkun(p);
    const old=(await semua('SELECT * FROM akun_pegawai WHERE id=?',p.id))[0];
    if(b.versiData!==await versiAkunAdmin(old))return konflikAkun();
    const roles=Object.values(scopePegawai),izin=permissions(b,old,roles);
    if(!izin)return gagal('Izin tidak valid.');
    const {surat,bmd,bos,mutu,layanan,humas}=izin;
    if(!roles.some(k=>izin[k])){
      if(!old)return {ok:true};
      const hasil=await db.batch([
        db.prepare('DELETE FROM akun_pegawai WHERE id=? AND versi=? AND username IS ?').bind(p.id,old.versi,old.username??null),
        audit(db,admin,'admin','cabut_akun',p.id,'berhasil',true),
        ...['akun_sesi','akun_pindah'].map(t=>db.prepare('DELETE FROM '+t+' WHERE id=? AND NOT EXISTS(SELECT 1 FROM akun_pegawai WHERE id=?)').bind(p.id,p.id))
      ]);
      return hasil[0].meta?.changes?{ok:true}:konflikAkun();
    }
    const pw=b.sandi||'',username=b.username===undefined?(old?.username||''):normalUsername(b.username);
    if(username&&!validUsername(username))return gagal('Username 3–30 karakter, diawali huruf; gunakan huruf, angka, titik, garis bawah atau strip.');
    if(!login&&!username)return gagal('Isi username untuk pegawai tanpa NIP/NUPTK.');
    if(login&&(await semua(dataAkunSQL)).filter(x=>identitasAkun(x)===login).length!==1)return gagal('NIP/NUPTK ganda. Koreksi master personel.');
    if(username&&(await semua('SELECT id FROM akun_pegawai WHERE username=? COLLATE NOCASE AND id<>?',username,p.id)).length)return gagal('Username sudah digunakan.');
    const loginDb=login||'pegawai:'+p.id;
    if((!old||old.login!==loginDb)&&!pw)return gagal('Tentukan kata sandi awal.');
    if(pw&&(typeof pw!=='string'||pw.length<6||pw.length>1024||pw.trim()!==pw))return gagal('Kata sandi minimal 6 karakter tanpa spasi awal/akhir.');
    const hash=pw?await hashSandi(pw):old.hash,versi=pw||!old||old.login!==loginDb||old.username!==(username||null)||roles.some(k=>old[k]!==izin[k])?crypto.randomUUID():old.versi;
    let changed;
    try{
      const q=old?db.prepare('UPDATE akun_pegawai SET login=?,hash=?,versi=?,surat=?,bmd=?,username=?,bos=?,mutu=?,layanan=?,humas=? WHERE id=? AND versi=? AND username IS ?').bind(loginDb,hash,versi,surat,bmd,username||null,bos,mutu,layanan,humas,p.id,old.versi,old.username??null)
        :db.prepare('INSERT INTO akun_pegawai(id,login,hash,versi,surat,bmd,username,bos,mutu,layanan,humas) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(p.id,loginDb,hash,versi,surat,bmd,username||null,bos,mutu,layanan,humas);
      [changed]=await db.batch([q,audit(db,admin,'admin','simpan_akun',p.id,'berhasil',true)]);
    }catch(e){if(String(e.message).includes('UNIQUE'))return gagal('Identitas atau username sudah digunakan.');throw e;}
    if(!changed.meta?.changes)return konflikAkun();
    if(!old||versi!==old.versi)await db.batch(['akun_sesi','akun_pindah'].map(t=>db.prepare('DELETE FROM '+t+' WHERE id=? AND NOT EXISTS(SELECT 1 FROM akun_pegawai a WHERE a.id='+t+'.id AND a.versi='+t+'.versi)').bind(p.id)));
    return {ok:true};
  }
  if (a === 'admin_dapodik_stat')return {ok:true,stats:JSON.parse(await setelan('dapodik_stat')||'null')};
  if (a === 'admin_dapodik_tambahan'){
    const s=JSON.parse(await setelan('dapodik_stat')||'null');if(!s)return gagal('Impor data siswa terlebih dahulu.');
    if(![b.l,b.p].every(v=>Number.isInteger(v)&&v>=0&&v<=10000))return gagal('Tambahan tidak valid.');
    await simpanSetelan('dapodik_stat',JSON.stringify({...s,tambahanL:b.l,tambahanP:b.p}));return {ok:true};
  }
  if (a === 'admin_dapodik_preview'||a === 'admin_dapodik_simpan'){
    const {plan,legacy,stats}=await rencanaDapodik(b.data);
    if(a==='admin_dapodik_preview')return {ok:true,preview:plan.map(({x,o})=>({nama:x.nama,jabatan:x.jabatan,status:o?'Perbarui':'Baru'})),legacy:legacy.length};
    const sql=[];
    for(const {x,o} of plan){
      const id=o?.id||crypto.randomUUID(),depan=o?.depan||'',belakang=o?.belakang||'';
      const nama=[depan,x.nama].filter(Boolean).join(' ')+(belakang?', '+belakang:'');
      sql.push(sisipBaris('es_pegawai',{id,ID_PTK:o?.ID_PTK||id,Nama_Lengkap:nama,NIP_NUPTK:x.nip||x.nuptk||o?.NIP_NUPTK||'',Pangkat_Golongan:x.pangkat,Jabatan:o?.kelompok?o.Jabatan:x.jabatan,Status_Aktif:o?.Status_Aktif||'YA'},'timpa'));
      sql.push(db.prepare('INSERT OR REPLACE INTO personel_nama VALUES(?,?,?,?)').bind(id,x.nama,depan,belakang));
      sql.push(db.prepare('INSERT OR REPLACE INTO personel_meta VALUES(?,?,?,?,?,?,?)').bind(id,x.kelompok,o?.foto||'',o?.tugas||x.tugas,o?.urutan||99,o?.publik??1,'Dapodik'));
      sql.push(db.prepare('INSERT OR REPLACE INTO personel_dapodik VALUES(?,?,?,?)').bind(id,x.nip,x.nuptk,x.status));
    }
    if(b.reset===true)for(const o of legacy)sql.push(db.prepare('DELETE FROM master_pegawai WHERE id=?').bind(o.id));
    const s=JSON.parse(await setelan('dapodik_stat')||'null');
    sql.push(db.prepare('INSERT OR REPLACE INTO setelan VALUES(?,?)').bind('dapodik_stat',JSON.stringify({...stats,tambahanL:s?.tambahanL||0,tambahanP:s?.tambahanP||0})));
    await db.batch(sql);return {ok:true,jumlah:plan.length};
  }
  if (a === 'admin_personel_list') return {ok:true,data:await semua("SELECT p.*,m.kelompok,m.foto,m.tugas,m.urutan,m.publik,m.sumber,n.nama AS nama_asli,n.depan AS gelar_depan,n.belakang AS gelar_belakang FROM master_pegawai p LEFT JOIN personel_meta m ON p.id=m.id LEFT JOIN personel_nama n ON p.id=n.id ORDER BY CASE WHEN m.urutan IS NULL OR m.urutan=99 THEN 999999 ELSE m.urutan END,p.Nama_Lengkap COLLATE NOCASE,p.id")};
  // Untuk mutasi media lama, sesi diperiksa kembali dalam SQL, setelah unggahan.
  const guardMediaAdmin = "EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)";
  const argsMediaAdmin = async () => [await sha(b.password), Date.now()];
  const tolakMediaAdmin = async (url) => {
    if(url){
      try{await env.MEDIA.delete(new URL(url).searchParams.get('media'));}
      catch{console.warn('Pembersihan unggahan admin gagal. Perlu rekonsiliasi.');}
    }
    return gagal('Sesi berakhir. Masuk kembali.');
  };
  if (a === 'admin_personel_simpan') {
    const d=b.data||{},nama=String(d.Nama_Lengkap||'').trim();
    if(!nama||!['pimpinan','guru','tendik','komite','ekstra'].includes(d.kelompok))return gagal('Nama dan kelompok wajib diisi.');
    const lama=d.id?await ambil('es_pegawai',d.id):null;
    if(d.id&&!lama)return gagal('Personel tidak ditemukan.');
    const id=lama?.id||crypto.randomUUID(),meta=(await semua('SELECT * FROM personel_meta WHERE id=?',id))[0];
    const foto=d.fotoBaru?await fotoR2(d.fotoBaru,asal,'personel'):meta?.foto||'';
    const depan=String(d.gelar_depan||'').trim().slice(0,80),belakang=String(d.gelar_belakang||'').trim().slice(0,80);
    const lengkap=[depan,nama].filter(Boolean).join(' ')+(belakang?', '+belakang:'');
    const r={...lama,id,ID_PTK:lama?.ID_PTK||id,Nama_Lengkap:lengkap,NIP_NUPTK:String(d.NIP_NUPTK||''),Pangkat_Golongan:String(d.Pangkat_Golongan||''),Jabatan:String(d.Jabatan||''),Status_Aktif:d.aktif?'YA':'TIDAK'};
    const args=await argsMediaAdmin();
    const hasil=await db.batch([
      sisipBaris('es_pegawai',r,'timpa',guardMediaAdmin,args),
      db.prepare('INSERT OR REPLACE INTO personel_nama SELECT ?,?,?,? WHERE '+guardMediaAdmin).bind(id,nama,depan,belakang,...args),
      db.prepare('INSERT OR REPLACE INTO personel_meta SELECT ?,?,?,?,?,?,? WHERE '+guardMediaAdmin).bind(id,d.kelompok,foto,String(d.tugas||''),(Number.isInteger(Number(d.urutan))&&Number(d.urutan)>0&&Number(d.urutan)<99?Number(d.urutan):99),d.publik?1:0,String(d.sumber||'Manual'),...args),
      audit(db,admin,'admin','simpan_personel',id,'berhasil',true)
    ]);
    if(!hasil[0].meta.changes)return tolakMediaAdmin(d.fotoBaru?foto:'');
    return {ok:true};
  }
  if (a === 'admin_personel_aktifkan') {await simpanSetelan('personel_siap','1');return {ok:true};}
  if (a === 'admin_slider_list') return {ok:true,data:await Promise.all((await semua('SELECT * FROM slider ORDER BY urutan,id')).map(async row=>({...row,versi:await sha(JSON.stringify(row))})))};
  if (a === 'admin_slider_hapus') {
    const row=(await semua('SELECT * FROM slider WHERE id=?',String(b.id)))[0];
    const konflik=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Data berubah. Muat ulang daftar terlebih dahulu.'});
    if(!row||b.versi!==await sha(JSON.stringify(row)))return konflik();
    const [hasil]=await db.batch([
      db.prepare('DELETE FROM slider WHERE '+Object.keys(row).map(k=>k+' IS ?').join(' AND ')+' AND '+guardMediaAdmin).bind(...Object.values(row),...await argsMediaAdmin()),
      db.prepare("INSERT INTO versi_data SELECT 'arsip_humas',?,1,?,?,?,? WHERE changes()=1").bind('slider/'+crypto.randomUUID(),Date.now(),admin.id,JSON.stringify(row),crypto.randomUUID()),
      audit(db,admin,'admin','hapus_slider',row.id,'berhasil',true)
    ]);
    return hasil.meta.changes?{ok:true}:konflik();
  }
  if (a === 'admin_slider_simpan') {
    const d=b.data||{}, lama=d.id ? (await semua('SELECT * FROM slider WHERE id=?',String(d.id)))[0] : null;
    const konflik=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Data berubah. Muat ulang daftar sebelum menyimpan kembali.'});
    if (d.id && (!lama||b.versi!==await sha(JSON.stringify(lama)))) return konflik();
    const judul=String(d.judul||'Selamat datang!').slice(0,120), urutan=Math.max(1,Math.min(99,Math.round(Number(d.urutan)||1)));
    if (!lama && !d.foto) return gagal('Pilih foto.');
    const gambar=d.foto ? await fotoR2(d.foto,asal,'slider') : lama.gambar;
    const id=lama?.id||crypto.randomUUID(),args=await argsMediaAdmin();
    const [hasil]=await db.batch([
      lama ? db.prepare('UPDATE slider SET judul=?,gambar=?,urutan=?,aktif=? WHERE '+Object.keys(lama).map(k=>k+' IS ?').join(' AND ')+' AND '+guardMediaAdmin).bind(judul,gambar,urutan,d.aktif?1:0,...Object.values(lama),...args) : db.prepare('INSERT INTO slider(id,judul,gambar,urutan,aktif) SELECT ?,?,?,?,? WHERE '+guardMediaAdmin).bind(id,judul,gambar,urutan,d.aktif?1:0,...args),
      audit(db,admin,'admin','simpan_slider',id,'berhasil',true)
    ]);
    if(!hasil.meta.changes){await tolakMediaAdmin(d.foto?gambar:'');return lama?konflik():gagal('Sesi berakhir. Masuk kembali.');}
    return {ok:true};
  }
  if (a === 'admin_erapor_get') return {ok:true,mode:await setelan('erapor_mode') || 'buka'};
  if (a === 'admin_erapor_set') {
    if (!['buka','tutup','maintenance'].includes(b.mode)) return gagal('Status tidak valid.');
    await simpanSetelan('erapor_mode', b.mode);
    return {ok:true};
  }
  if (a === 'admin_logout') { await db.batch([db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(await sha(b.password)),audit(db,admin,'admin','keluar','','berhasil',true)]); return { ok: true }; }
  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (typeof b.password_baru !== 'string' || b.password_baru.length < 8 || b.password_baru.length > 1024) return gagal('Kata sandi baru harus 8–1024 karakter.');
    const [changed]=await db.batch([
      db.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'pw',? WHERE EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(await hashSandi(b.password_baru),await sha(b.password),Date.now()),
      audit(db,admin,'admin','ubah_sandi','','berhasil',true),
      db.prepare('DELETE FROM admin_sessions WHERE changes()=1')
    ]);
    if(!changed.meta.changes)return gagal('Sesi berakhir. Masuk kembali.');
    return { ok: true };
  }


  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = ['berita','pengumuman','kalender'].includes(b.tabel) ? await Promise.all((await semua('SELECT * FROM '+b.tabel+' ORDER BY urut DESC')).map(async row => { const versi = await sha(JSON.stringify(row)); const {urut,...r}=row; return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v??''])),versi}; })) : await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    if(['berita','pengumuman','kalender'].includes(b.tabel))return gagal('Gunakan formulir konten dengan versi data.');
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, row = d.id && (await semua('SELECT * FROM '+t+' WHERE id=?',String(d.id)))[0], lama = row && Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v??'']));
    const konflik=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Data berubah. Muat ulang daftar sebelum menyimpan kembali.'});
    if(d.id&&(!row||b.versi!==await sha(JSON.stringify(row))))return konflik();
    if(d.id&&!lama)return gagal('Data tidak ditemukan. Muat ulang.');
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = r.gambar.startsWith('data:image/') ? await fotoR2(r.gambar, asal, 'berita') : await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      const kini=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Pontianak',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const valid=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
      r.tanggal ||= kini;
      r.status ||= 'Terbit';r.sifat ||= 'Biasa';
      if(!['Terbit','Draf','Selesai'].includes(r.status)||!['Biasa','Penting','Segera'].includes(r.sifat))return gagal('Status atau sifat tidak valid.');
      if(!valid(r.tanggal)||(r.batas&&(!valid(r.batas)||r.batas<r.tanggal)))return gagal('Tanggal posting dan batas harus valid; batas tidak boleh mendahului posting.');
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    const [hasil]=await db.batch([
      row ? db.prepare('UPDATE '+t+' SET '+kolomD1(t).slice(1).map(k=>k+'=?').join(',')+' WHERE '+Object.keys(row).map(k=>k+' IS ?').join(' AND ')+' AND '+guardMediaAdmin).bind(...kolomD1(t).slice(1).map(k=>String(r[k]??'')),...Object.values(row),...await argsMediaAdmin()) : sisipBaris(t,r,'timpa',guardMediaAdmin,await argsMediaAdmin()),
      audit(db,admin,'admin','simpan_'+t,r.id,'berhasil',true)
    ]);
    if(!hasil.meta.changes){await tolakMediaAdmin(t==='berita'&&String(d.gambar||'').startsWith('data:image/')?r.gambar:'');return row?konflik():gagal('Sesi berakhir. Masuk kembali.');}
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    {
      const t=a.slice(12);
      const row=(await semua('SELECT * FROM '+t+' WHERE id=?',String(b.id)))[0];
      const konflik=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Data berubah. Muat ulang daftar terlebih dahulu.'});
      if(!row||b.versi!==await sha(JSON.stringify(row)))return konflik();
      const [hasil]=await db.batch([
        db.prepare('DELETE FROM '+t+' WHERE '+Object.keys(row).map(k=>k+' IS ?').join(' AND ')+' AND '+guardMediaAdmin).bind(...Object.values(row),...await argsMediaAdmin()),
        db.prepare("INSERT INTO versi_data SELECT 'arsip_humas',?,1,?,?,?,? WHERE changes()=1").bind(t+'/'+crypto.randomUUID(),Date.now(),admin.id,JSON.stringify(row),crypto.randomUUID()),
        audit(db,admin,'admin','hapus_'+t,row.id,'berhasil',true)
      ]);
      return hasil.meta.changes?{ok:true}:konflik();
    }

  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
// Snapshot compare-and-swap untuk agenda; tidak memerlukan migrasi tabel.
const versiAgenda = (t,r) => sha(JSON.stringify(kolomD1(t).map(k=>String(r[k]??''))));
const agendaBerversi = async (t,rows) => Promise.all(rows.map(async r=>({...r,versiData:await versiAgenda(t,r)})));
const syaratAgenda = (t,r) => ({sql:kolomD1(t).map(k=>`COALESCE("${k}",'')=?`).join(' AND '),nilai:kolomD1(t).map(k=>String(r[k]??''))});
const konflikAgenda = () => ({ok:false,kode:'KONFLIK_VERSI',error:'Data telah diperbarui atau dihapus pengguna lain. Muat ulang sebelum menyimpan.'});
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function kelolaSurat(p, a, asal) {
  const actor=await akunPribadi(p.pin,'esurat');
  if(actor&&actor.surat!==1&&a!=='es_muat')return gagal('Pemantau hanya dapat membaca laporan.');
  if (!actor) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  if(actor.surat===2)return {sukses:true,wajibPin:true,pemantau:true,ringkasan:await ringkasanBaca('esurat')};
  const catat=(aksi,ref)=>audit(db,actor,'esurat',aksi,ref,'berhasil',true);
  async function tulisAgenda(q,ref){
    const [result]=await db.batch([q,catat(a,ref)]);
    return result;
  }
  const cfg = await atur();
  const kepala = await semua("SELECT p.Nama_Lengkap,p.NIP_NUPTK,p.Pangkat_Golongan FROM master_pegawai p JOIN personel_meta m ON m.id=p.id WHERE m.kelompok='pimpinan' AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA' ORDER BY m.urutan,p.urut");
  const kepsek = kepala.length===1? kepala[0]:null;
  cfg.NAMA_KEPSEK=kepsek?.Nama_Lengkap||'';
  cfg.NIP_KEPSEK=kepsek?.NIP_NUPTK||'';
  cfg.PANGKAT_KEPSEK=kepsek?.Pangkat_Golongan||'';
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const eksternal=new Set((await semua("SELECT id FROM personel_meta WHERE kelompok IN ('komite','ekstra')")).map(x=>x.id));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: (await aktif('es_pegawai', 'Status_Aktif')).filter(x=>!eksternal.has(x.id)), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: await agendaBerversi('es_keluar',keluar), agendaMasuk: await agendaBerversi('es_masuk',await baris('es_masuk')), arsipDigital: await agendaBerversi('es_arsip',await baris('es_arsip'))
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    if(!kepsek)throw Error('Tetapkan tepat satu kepala sekolah aktif melalui Belutmetik sebelum membuat surat.');
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK, NIP_KEPSEK: cfg.NIP_KEPSEK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulisAgenda(sisipBaris('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs },'timpa'),id);
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    const eksternalIds=new Set((await semua("SELECT id FROM personel_meta WHERE kelompok IN ('komite','ekstra')")).map(x=>x.id));
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      d.es_atur=d.es_atur.filter(x=>!['NAMA_KEPSEK','NIP_KEPSEK','PANGKAT_KEPSEK'].includes(x.Key));
      d.es_pegawai=d.es_pegawai.filter(x=>!eksternalIds.has(x.id));
      return { ok: true, ...d };
    }
    if(p.tabel==='es_pegawai')throw Error('Kelola personel melalui Belutmetik.');
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if(p.tabel==='es_atur'&&['NAMA_KEPSEK','NIP_KEPSEK','PANGKAT_KEPSEK'].includes(lama?.Key))throw Error('Data kepala sekolah dikelola melalui Belutmetik.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await tulisAgenda(db.prepare('DELETE FROM '+tabelD1(p.tabel)+' WHERE id=?').bind(p.id),p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulisAgenda(sisipBaris(p.tabel,r,'timpa'),r.id);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    if(!Object.hasOwn(BOLEH,p.tabel))throw Error('Tabel tidak dikenali.');
    const lama=await ambil(p.tabel,p.id);
    if(!lama||p.versiData!==await versiAgenda(p.tabel,lama))return konflikAgenda();
    const {sql,nilai}=syaratAgenda(p.tabel,lama),t=tabelD1(p.tabel);
    let hasil;
    if(a==='es_hapus')hasil=await tulisAgenda(db.prepare(`DELETE FROM "${t}" WHERE ${sql}`).bind(...nilai),p.id);
    else{
      const k=BOLEH[p.tabel].filter(k=>p.data?.[k]!==undefined);
      if(!k.length)return {ok:true};
      hasil=await tulisAgenda(db.prepare(`UPDATE "${t}" SET ${k.map(x=>`"${x}"=?`).join(',')} WHERE ${sql}`).bind(...k.map(x=>String(p.data[x])),...nilai),p.id);
    }
    return hasil.meta?.changes?{ok:true}:konflikAgenda();
  }
  if (a === 'es_manual') {
    if(!kepsek)throw Error('Tetapkan tepat satu kepala sekolah aktif melalui Belutmetik sebelum mencatat surat.');
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch([...rows.map(r => sisipBaris('es_keluar', r)),catat(a,rows[0].id)]); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    if(r.Status_Kode!=='Manual'||r.Link_PDF!=='-')return konflikAgenda();
    const link=await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL,r.No_Urut);
    const hasil=await tulisAgenda(db.prepare('UPDATE agenda_surat_keluar SET Link_PDF=? WHERE id=? AND Status_Kode=? AND Link_PDF=?').bind(link,r.id,'Manual','-'),r.id);
    return hasil.meta?.changes?{ok:true}:konflikAgenda();
  }
  if(a==='es_masuk'||a==='es_arsip')return catatAgenda(db,actor,p,{tahunIni,tgl,kini,unggah,cfg,sha});
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function penandatanganBmd(pengaturan={}){
 const pegawai=await semua("SELECT p.id,p.Nama_Lengkap AS nama,p.NIP_NUPTK AS identitas,p.Jabatan AS jabatan,m.kelompok,m.tugas,d.nip FROM master_pegawai p JOIN personel_meta m ON m.id=p.id LEFT JOIN personel_dapodik d ON d.id=p.id WHERE m.kelompok IN ('pimpinan','guru','tendik') AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA' ORDER BY p.Nama_Lengkap");
 const nip=x=>String(x?.nip||'').trim()||(/^\d{18}$/.test(String(x?.identitas||'').trim())?String(x.identitas).trim():'');
 const kepala=pegawai.filter(x=>x.kelompok==='pimpinan'),bendahara=pegawai.filter(x=>x.kelompok!=='pimpinan'&&/\bbendahara\b/i.test(x.jabatan+' '+x.tugas));
 const pilihan=pegawai.filter(x=>x.kelompok!=='pimpinan'),id=String(pengaturan.bendaharaId||'');
 const k=kepala.length===1?kepala[0]:null,ben=id?pilihan.find(x=>x.id===id):bendahara.length===1?bendahara[0]:null;
 return {kepala:k?.nama||'',nipK:nip(k),bend:ben?.nama||'',nipB:nip(ben),bendaharaId:ben?.id||'',tempat:String(pengaturan.tempat||''),pegawai:pilihan.map(x=>({id:x.id,nama:x.nama})),pesan:!k?'Tetapkan satu kepala sekolah aktif di Belutmetik.':!ben?'Pilih bendahara dari personel aktif.':''};
}
async function ringkasanBaca(scope){
 const daftar=scope==='esurat'?{Keluar:'agenda_surat_keluar',Masuk:'agenda_surat_masuk',Arsip:'arsip_digital'}:{'Baris inventaris':'bmd_barang'};
 return (await semua('SELECT '+Object.entries(daftar).map(([label,t])=>'(SELECT count(*) FROM '+t+') AS "'+label+'"').join(',')))[0];
}
async function bmd(b) {
  const actor=await akunPribadi(b.pin,'bmd');
  if(actor&&actor.bmd!==1&&b.aksi!=='muat')return gagal('Pemantau hanya dapat membaca laporan.');
  if (!actor) return { error: 'Kunci akses salah.' };
  if(actor.bmd===2)return {pemantau:true,ringkasan:await ringkasanBaca('bmd')};
  const rev = Number(await setelan('bmd_rev') || 0);
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null')||{};
  if(b.aksi==='penandatangan')return {ttd:await penandatanganBmd({...ttd,...(typeof b.bendaharaId==='string'?{bendaharaId:b.bendaharaId}:{})})};
  if(b.aksi==='muat' && b.revDikenal===rev)return {rev,tetap:true,ttd:await penandatanganBmd(ttd)};
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  if (b.aksi === 'muat') return { rev, barang, ttd:await penandatanganBmd(ttd) };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  const fingerprint=await sha(JSON.stringify([actor.id,b.rev,b.barang,b.ttd?.tempat,b.ttd?.bendaharaId]));
  if(Number(b.rev)+1===rev&&await setelan('bmd_permintaan')===fingerprint)return {rev};
  if (Number(b.rev) !== rev) return { kode:'KONFLIK_VERSI', error: 'Data di database sudah berubah dari perangkat lain. Simpan cadangan perubahan lokal sebelum memuat ulang.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  const guard = "COALESCE((SELECT v FROM setelan WHERE k='bmd_rev'),'0')=?";
  const expected = String(rev);
  const hasil = await db.batch([
    db.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'bmd_cadangan',? WHERE "+guard).bind(JSON.stringify(barang),expected),
    db.prepare('DELETE FROM bmd_barang WHERE '+guard).bind(expected),
    db.prepare(`INSERT INTO bmd_barang (kib,kode,nama,jumlah,harga,tanggal,isi)
      SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),
             json_extract(value,'$[3]'),json_extract(value,'$[4]'),json_extract(value,'$[5]'),json_extract(value,'$[6]')
      FROM json_each(?) WHERE `+guard+' ORDER BY key')
      .bind(JSON.stringify(b.barang.map(x=>[...[x.j,x.aset,x.nama,x.jumlah,x.harga,x.tgl].map(v=>String(v??'')),JSON.stringify(x)])),expected),
    db.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'bmd_ttd',? WHERE "+guard).bind(JSON.stringify({tempat:String(b.ttd?.tempat||'').slice(0,200),bendaharaId:String(b.ttd?.bendaharaId||'').slice(0,100)}),expected),
    db.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'bmd_permintaan',? WHERE "+guard).bind(fingerprint,expected),
    db.prepare("INSERT OR REPLACE INTO setelan(k,v) SELECT 'bmd_rev',? WHERE "+guard).bind(String(rev + 1),expected),
    audit(db,actor,'bmd','simpan',String(rev+1),'berhasil',true)
  ]);
  if(!hasil[hasil.length-1]?.meta?.changes)return {kode:'KONFLIK_VERSI',error:'Data di database sudah berubah dari perangkat lain. Simpan cadangan perubahan lokal sebelum memuat ulang.'};
  return { rev: rev + 1 };
}

return {
  async fetch(req, e) {

    const origin = req.headers.get('Origin');
    const allowed = new Set([adminOrigin,'https://sdn05-surat.pages.dev','https://sdn05tekarang.sch.id', 'https://www.sdn05tekarang.sch.id', 'https://sdn05-esurat.pages.dev', 'https://surat.sdn05tekarang.sch.id', 'https://bmd.sdn05tekarang.sch.id', 'https://sdn05-bmd.pages.dev', 'https://sdn05tekarang-site.pages.dev', 'https://sdn05tekarang.pages.dev', ...['humas','bos','mutu','layanan'].map(k=>new URL(aplikasiTerpercaya[k]).origin)]);
    if (origin && !allowed.has(origin) && ['POST', 'PUT', 'OPTIONS'].includes(req.method)) return new Response(null, { status: 403 });
    if(origin&&allowed.has(origin)){H['Access-Control-Allow-Origin']=origin;H.Vary='Origin'}
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      const media = new URL(req.url).searchParams.get('media');
      if (req.method==='GET' && media!==null) {
        if (!/^(slider|berita|personel)\/[a-f0-9-]{36}\.(webp|jpeg|png)$/.test(media)) return new Response('Tidak ada',{status:404});
        const obj=await e.MEDIA.get(media);
        if (!obj) return new Response('Tidak ada',{status:404});
        return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata.contentType,'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
      }
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'GET' && q.action === 'turnstile_config') return out({ ok: true, sitekey: e.TURNSTILE_SITEKEY || '', faktorAdmin:false });
      await pastikanStruktur(e.DB);
      if(req.method==='GET'&&q.action==='tema_css'){
        const body=await cssPublik(db);
        const etag='"'+await sha(body)+'"';
        const headers={'Content-Type':'text/css; charset=utf-8','Cache-Control':'public, max-age=300','ETag':etag,'X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'};
        return req.headers.get('If-None-Match')===etag?new Response(null,{status:304,headers}):new Response(body,{headers});
      }
      if(req.method==='GET'&&['visi_misi','profil_sekolah','data_portal'].includes(q.action)){
        const data=q.action==='data_portal'?await Promise.all([bacaProfil(db),bacaVisiMisiPublik(db)]).then(([profil,visiMisi])=>({ok:true,data:{profil:profil.data,visiMisi:visiMisi.data},versi:{profil:profil.versi,visiMisi:visiMisi.versi}})):await (q.action==='profil_sekolah'?bacaProfil(db):bacaVisiMisiPublik(db));
        const body=JSON.stringify(data),etag='"'+await sha(body)+'"';
        const headers={...H,'Cache-Control':'public, max-age=300',ETag:etag,'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
        return req.headers.get('If-None-Match')===etag?new Response(null,{status:304,headers}):new Response(body,{headers});
      }
      if(req.method==='GET'&&q.action==='transparansi'){
        const [reports,surveys]=await Promise.all([publik(db),info(e)]);
        for(const x of surveys.data)reports.data.push({...x,tahun:Number(x.periode.slice(0,4)),scope:'skm'});
        const body=JSON.stringify(reports),etag='"'+await sha(body)+'"';
        const headers={...H,'Cache-Control':'public, no-cache',ETag:etag,'Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
        return req.headers.get('If-None-Match')===etag?new Response(null,{status:304,headers}):new Response(body,{headers});
      }
      if(req.method==='GET'&&q.action==='skm_info')return out(await info(e));
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if(b.scope==='surat')b.scope=scopeSesi(b.scope);
        if(b.tujuan==='surat')b.tujuan=scopeSesi(b.tujuan);
        if(a==='skm_kirim')return out(await kirim(e,b,sha));
        if(a==='skm_rekap'||a==='skm_terbit'||a==='skm_tindak')return out(await rekap(e,await akunPribadi(b.pin,b.scope),b));
        if(['operasi_baca','operasi_simpan','operasi_hapus'].includes(a)){
          const baru=[];
          const hasil=await redaksi(db,await akunPribadi(b.pin,b.scope),b,{K,sha,waktu,foto:async(data,t)=>{
            const url=await fotoR2(data,u.origin,t);
            baru.push(new URL(url).searchParams.get('media'));
            return url;
          }});
          // Hanya hapus unggahan baru saat penolakan transaksi sudah pasti.
          // Jika batch melempar kesalahan, status commit mungkin tidak diketahui.
          if(hasil.ok===false)for(const key of baru){
            try{await e.MEDIA.delete(key);}catch{console.warn('Pembersihan unggahan redaksi gagal. Perlu rekonsiliasi.');}
          }
          return out(hasil);
        }
        if(['visi_misi_baca','visi_misi_simpan'].includes(a))return out(await visiMisi(db,await akunPribadi(b.pin,'mutu'),b,await sha('pegawai:mutu:'+b.pin)));
        if(['laporan_baca','laporan_simpan','laporan_riwayat','laporan_pulihkan'].includes(a))return out(await laporan(db,await akunPribadi(b.pin,b.scope),b));
        if(a==='super_tukar'){
          const scope=b.scope;
          if((!roleScope(scope)&&scope!=='admin')||origin!==new URL(tujuanURL(scope)).origin||!/^([a-f0-9]{64})$/.test(b.kode))return out(gagal('Tujuan tidak valid.'));
          const token=hex(crypto.getRandomValues(new Uint8Array(32)));
          const digest=await sha(scope==='admin'?token:'pegawai:'+scope+':'+token);
          const ok=await ambilAdmin(db,scope,await sha('tukar:'+b.kode),digest);
          return out(ok?{ok,token}:gagal('Kode tidak berlaku.'));
        }
        if(a==='akun_pindah'){
          const scope=b.scope,tujuan=b.tujuan;
          if(scope!==tujuan&&(tujuan==='admin'||roleScope(tujuan))&&(scope==='admin'||roleScope(scope))){
            const kode=hex(crypto.getRandomValues(new Uint8Array(32)));
            const digest=await sha(scope==='admin'?b.pin:'pegawai:'+scope+':'+b.pin);
            if(scope==='admin'||(await akunPribadi(b.pin,scope))?.superAdmin){
              const ok=await pindahAdmin(db,scope,tujuan,digest,await sha('verifikasi:'+kode));
              return out(ok?{ok,kode,verifikasi:adminOrigin+'/'}:gagal('Sesi berakhir.'));
            }
          }
          if(!roleScope(scope)||!roleScope(tujuan)||scope===tujuan)return out(gagal('Tujuan tidak valid.'));
          const personal=await akunPribadi(b.pin,scope),role=roleScope(tujuan);
          if(!personal||!personal[role])return out(gagal('Hak akses tidak sesuai.'));
          const kode=hex(crypto.getRandomValues(new Uint8Array(32))),hash=await sha('pindah:'+kode),now=Date.now(),asal=await sha('pegawai:'+scope+':'+b.pin);
          const hasil=await db.batch([
            db.prepare('DELETE FROM akun_pindah WHERE expires<=?').bind(now),
            db.prepare('INSERT INTO akun_pindah(kode,id,scope,versi,expires) SELECT ?,a.id,?,a.versi,? FROM akun_pegawai a JOIN akun_sesi s ON s.id=a.id AND s.versi=a.versi WHERE s.token=? AND s.scope=? AND s.expires>? AND a.'+role+' IN (1,2)').bind(hash,tujuan,now+300000,asal,scope,now),
            db.prepare('DELETE FROM akun_sesi WHERE token=? AND scope=? AND id=? AND EXISTS(SELECT 1 FROM akun_pindah WHERE kode=?)').bind(asal,scope,personal.id,hash),
            audit(db,personal,scope,'pindah',tujuan,'berhasil',true)
          ]);
          if(!hasil[1].meta?.changes)return out(gagal('Sesi berakhir. Masuk kembali.'));
          return out({ok:true,kode});
        }
        if(a==='akun_pindah_info'){
          if(!roleScope(b.scope)||typeof b.kode!=='string'||!/^[a-f0-9]{64}$/.test(b.kode))return out(gagal('Kode pindah tidak valid.'));
          const role=roleScope(b.scope);
          const x=(await semua('SELECT a.id,a.login,a.username FROM akun_pindah t JOIN akun_pegawai a ON a.id=t.id AND a.versi=t.versi WHERE t.kode=? AND t.scope=? AND t.expires>? AND a.'+role+' IN (1,2)',await sha('pindah:'+b.kode),b.scope,Date.now()))[0],p=x?await pegawaiAkun(x.id):null;
          if(!p||(identitasAkun(p)||'pegawai:'+p.id)!==x.login)return out(gagal('Kode pindah berakhir. Masuk dengan akun biasa.'));
          return out({ok:true,nama:p.nama,username:x.username||identitasAkun(p)});
        }
        if(a==='akun_profil'||a==='akun_sandi'||a==='akun_username'){
          const scope=b.scope;
          if(scope==='admin'?!await sesiValid(b.pin,'admin'):!roleScope(scope))return out(gagal('Sesi berakhir. Masuk kembali.'));
          const personal=scope==='admin'?null:await akunPribadi(b.pin,scope);
          if(scope!=='admin'&&!personal)return out(gagal('Sesi berakhir. Masuk kembali.'));
          if(!personal||personal.superAdmin){
            if(a==='akun_profil')return out({ok:true,profil:{superAdmin:true,pribadi:false,nama:'Super Admin',jabatan:scope==='admin'?'Belutmetik':roleScope(scope),peran:['Super Admin'],aplikasi:opsiSuper(),izin:1}});
            if(scope!=='admin')return out(gagal('Kelola identitas melalui Belutmetik.'));
          }
          if(a==='akun_profil'){
            const aplikasi=(await aplikasiAkun()).filter(x=>[1,2].includes(personal[x.kode]));
            return out({ok:true,profil:{izin:personal[roleScope(scope)],nama:personal.personel.nama,jabatan:personal.personel.jabatan,
              foto:personal.personel.foto||'',login:identitasAkun(personal.personel),username:personal.username||'',pribadi:true,
              aplikasi,peran:aplikasi.map(x=>x.nama+' ('+labels[personal[x.kode]]+')')}});
          }
          if(a==='akun_username'){
            if(!personal)return out(gagal('Fitur ini khusus akun pegawai.'));
            const username=normalUsername(b.username);if(!validUsername(username))return out(gagal('Username 3–30 karakter, diawali huruf; gunakan huruf, angka, titik, garis bawah atau strip.'));
            try{const changed=await run('UPDATE akun_pegawai SET username=? WHERE id=? AND versi=?',username,personal.id,personal.versi);if(!changed.meta?.changes)return out(gagal('Akun berubah. Masuk kembali.'));}catch(e){if(String(e.message).includes('UNIQUE'))return out(gagal('Username sudah digunakan.'));throw e;}return out({ok:true});
          }
          const minSandi=personal?6:8;
          if(typeof b.password_baru!=='string'||b.password_baru.length<minSandi||b.password_baru.length>1024||b.password_baru.trim()!==b.password_baru||b.password_baru!==b.konfirmasi||b.password_baru===b.password_lama)return out(gagal('Kata sandi baru minimal '+minSandi+' karakter, berbeda, dan konfirmasi harus sama.'));
          const ip=await sha('profil:'+scope+':'+(req.headers.get('CF-Connecting-IP')||'unknown')),now=Date.now();
          const attempt=(await semua('INSERT INTO admin_attempts (ip,count,expires) VALUES (?,1,?) ON CONFLICT(ip) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END WHERE expires<=? OR count<5 RETURNING count',ip,now+900000,now,now,now))[0];
          if(!attempt)return out(gagal('Terlalu banyak percobaan. Coba kembali dalam 15 menit.'));
          if(personal){
            if(typeof b.password_lama!=='string'||b.password_lama.length>1024||personal.hash!==await hashSandi(b.password_lama,personal.hash.split(':')[1]))return out(gagal('Kata sandi lama tidak sesuai.'));
            const changed=await run('UPDATE akun_pegawai SET hash=?,versi=? WHERE id=? AND versi=?',await hashSandi(b.password_baru),crypto.randomUUID(),personal.id,personal.versi);
            if(!changed.meta?.changes)return out(gagal('Akun berubah. Masuk kembali.'));
            await db.batch([db.prepare('DELETE FROM akun_sesi WHERE id=?').bind(personal.id),db.prepare('DELETE FROM akun_pindah WHERE id=?').bind(personal.id)]);
          }else{
            const k='pw',lama=await setelan(k)||'';
            if(!await cekSandi(b.password_lama))return out(gagal('Kata sandi lama tidak sesuai.'));
            const changed=await run("INSERT OR REPLACE INTO setelan(k,v) SELECT ?,? WHERE COALESCE((SELECT v FROM setelan WHERE k=?),'')=?",k,await hashSandi(b.password_baru),k,lama);
            if(!changed.meta?.changes)return out(gagal('Kata sandi sudah berubah. Masuk kembali.'));
            await run('DELETE FROM admin_sessions');
          }
          await run('DELETE FROM admin_attempts WHERE ip=?',ip);return out({ok:true});
        }
        if (['surat_ganti_password','esurat_ganti_password','bmd_ganti_password'].includes(a)) return out(gagal('Gunakan menu profil untuk mengubah kata sandi pribadi.'));
        if (/^(humas|surat|esurat|bmd|bos|mutu|layanan)_(login|logout)$/.test(a)) {
          const scope = scopeSesi(a.split('_')[0]);
          if (a.endsWith('_logout')) {
            const actor=await akunPribadi(b.pin,scope);
            if(actor)await db.batch([db.prepare('DELETE FROM '+(actor.superAdmin?'super_sesi':'akun_sesi')+' WHERE token=? AND scope=?').bind(await sha('pegawai:'+scope+':'+b.pin),scope),audit(db,actor,scope,'keluar','','berhasil',true)]);
            return out({ok:true});
          }
          if(!b.kode_pindah&&!String(b.username||b.nip||'').trim())return out(gagal('Masukkan Username/NIP/NUPTK akun pribadi.'));
          if (!e.TURNSTILE_SECRET || typeof b.turnstile !== 'string' || !b.turnstile) return out(gagal('Verifikasi keamanan diperlukan.'));
          const check = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:e.TURNSTILE_SECRET,response:b.turnstile,remoteip:req.headers.get('CF-Connecting-IP')||''})})).json();
          const hosts = scope === 'esurat' ? ['sdn05-surat.pages.dev','sdn05-esurat.pages.dev','surat.sdn05tekarang.sch.id'] : scope === 'bmd' ? ['bmd.sdn05tekarang.sch.id','sdn05-bmd.pages.dev'] : [new URL(aplikasiTerpercaya[roleScope(scope)]).hostname];
          if (!check.success || !hosts.includes(check.hostname) || check.action !== a) return out(gagal('Verifikasi keamanan gagal.'));
          const ip = await sha(scope + ':' + (req.headers.get('CF-Connecting-IP') || 'unknown'));
          const now = Date.now();
          const attempt = (await semua('INSERT INTO admin_attempts (ip, count, expires) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET count = CASE WHEN expires <= ? THEN 1 ELSE count + 1 END, expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END WHERE expires <= ? OR count < 5 RETURNING count', ip, now + 900000, now, now, now))[0];
          if (!attempt) return out(gagal('Terlalu banyak percobaan. Coba kembali dalam 15 menit.'));
          if(b.kode_pindah){
            if(typeof b.kode_pindah!=='string'||!/^[a-f0-9]{64}$/.test(b.kode_pindah))return out(gagal('Kode pindah tidak valid.'));
            const hash=await sha('pindah:'+b.kode_pindah),role=roleScope(scope);
            const akun=(await semua('SELECT a.* FROM akun_pindah t JOIN akun_pegawai a ON a.id=t.id AND a.versi=t.versi WHERE t.kode=? AND t.scope=? AND t.expires>? AND a.'+role+' IN (1,2)',hash,scope,Date.now()))[0],p=akun?await pegawaiAkun(akun.id):null;
            if(!akun||!p||(identitasAkun(p)||'pegawai:'+p.id)!==akun.login)return out(gagal('Kode pindah berakhir. Gunakan akun biasa.'));
            if(typeof b.pin!=='string'||b.pin.length>1024||akun.hash!==await hashSandi(b.pin,akun.hash.split(':')[1]))return out(gagal('Kata sandi tidak sesuai.'));
            const used=await run('DELETE FROM akun_pindah WHERE kode=? AND scope=? AND expires>? AND versi=?',hash,scope,Date.now(),akun.versi);
            if(!used.meta?.changes)return out(gagal('Kode pindah sudah digunakan. Masuk dengan akun biasa.'));
            await run('DELETE FROM admin_attempts WHERE ip=?',ip);
            return out({ok:true,token:await sesiPegawai(akun,scope)});
          }
          if(String(b.username||b.nip||'').trim()){
            const login=normalUsername(b.username||b.nip),role=roleScope(scope);
            const akun=(await semua('SELECT * FROM akun_pegawai WHERE (login=? OR username=? COLLATE NOCASE) AND '+role+' IN (1,2)',login,login))[0],p=akun?await pegawaiAkun(akun.id):null;
            if(!akun||!p||(identitasAkun(p)||'pegawai:'+p.id)!==akun.login||typeof b.pin!=='string'||b.pin.length>1024||akun.hash!==await hashSandi(b.pin,akun.hash.split(':')[1]))return out(gagal('Username/NIP/NUPTK, kata sandi, atau hak akses tidak sesuai.'));
            await run('DELETE FROM admin_attempts WHERE ip=?',ip);
            return out({ok:true,token:await sesiPegawai(akun,scope)});
          }
          return out(gagal('Masukkan Username/NIP/NUPTK akun pribadi.'));
        }
        if(a==='admin_reset_finish')return out(await resetAdminSelesai(e.DB,e.ADMIN_RESET_KEY,b));
        if (a === 'admin_login') {
          if (!e.TURNSTILE_SECRET || typeof b.turnstile !== 'string' || !b.turnstile) return out(gagal('Verifikasi keamanan diperlukan.'));
          const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: b.turnstile, remoteip: req.headers.get('CF-Connecting-IP') || '' }) });
          const check = await verification.json();
          if (!check.success || !['sdn05tekarang.sch.id','belutmetik.sdn05tekarang.sch.id'].includes(check.hostname) || check.action !== 'admin_login') return out(gagal('Verifikasi keamanan gagal.'));
          const ip = await sha(req.headers.get('CF-Connecting-IP') || 'unknown');
          const now = Date.now();
          const attempt = (await semua('INSERT INTO admin_attempts (ip, count, expires) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET count = CASE WHEN expires <= ? THEN 1 ELSE count + 1 END, expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END WHERE expires <= ? OR count < 5 RETURNING count', ip, now + 900000, now, now, now))[0];
          if (!attempt) return out(gagal('Terlalu banyak percobaan. Coba kembali dalam 15 menit.'));
          if(resetKeyAktif(e.ADMIN_RESET_KEY)&&b.password===e.ADMIN_RESET_KEY){
            if(b.verifikasi)return out(gagal('Pemulihan tidak dapat digunakan untuk pindah aplikasi.'));
            let token;try{token=await resetAdminMulai(e.DB,e.ADMIN_RESET_KEY,b.password,ip);}catch{return out(gagal('Kunci pemulihan tidak tersedia. Buat kunci baru.'));}
            if(!token)return out(gagal('Kunci pemulihan tidak tersedia. Buat kunci baru.'));
            return out({ok:true,reset_required:true,reset_token:token});
          }
          const before=await setelan('pw');
          if (!await cekSandi(b.password)) return out(gagal('Kunci akses salah.'));
          const stored = await setelan('pw');
          if(before!==stored)return out(gagal('Kata sandi berubah. Masuk kembali.'));
          if(b.verifikasi){
            if(origin!==adminOrigin||check.hostname!==new URL(adminOrigin).hostname||typeof b.verifikasi!=='string'||!/^[a-f0-9]{64}$/.test(b.verifikasi))return out(gagal('Asal atau kode verifikasi tidak valid.'));
            const kode=hex(crypto.getRandomValues(new Uint8Array(32)));
            const target=await terbitAdmin(db,await sha('verifikasi:'+b.verifikasi),await sha('tukar:'+kode),stored);
            if(!target)return out(gagal('Permintaan pindah berakhir.'));
            await run('DELETE FROM admin_attempts WHERE ip=?',ip);
            return out({ok:true,kode,url:tujuanURL(target)});
          }
          let verifiedHash=stored;
          if (!stored || !stored.startsWith('pbkdf2:')) {
            const upgraded = await hashSandi(b.password);
            if (stored) await run('UPDATE setelan SET v = ? WHERE k = ? AND v = ?', upgraded, 'pw', stored);
            else await run('INSERT OR IGNORE INTO setelan (k, v) VALUES (?, ?)', 'pw', upgraded);
            verifiedHash=upgraded;
          }
          await run('DELETE FROM admin_attempts WHERE ip = ?', ip);
          return out({ ok: true, token: await sesiBaru(verifiedHash) });
        }
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? kelolaSurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await sesiValid(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        return out(gagal('Gunakan menu Aplikasi Sekolah terbaru untuk menyimpan daftar.'),409);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list', 'slider_list', 'personel_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link WHERE publik=1 ORDER BY id'));
    } catch (err) {
      return out(gagal('Terjadi kesalahan pada server.'), 500);
    }
  }
};

}
