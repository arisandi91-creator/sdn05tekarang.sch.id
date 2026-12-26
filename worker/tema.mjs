import {admin,audit} from './kendali.mjs';
export const bawaan=Object.freeze({utama:'#b91c1c',gelap:'#991b1b',pekat:'#450a0a',lembut:'#fef2f2',garis:'#fecaca',aksen:'#d4a72c',latar:'#f8fafc',font:'Inter',radius:10});
const fonts=Object.freeze({Inter:'Inter, system-ui, sans-serif',Arial:'Arial, sans-serif',Georgia:'Georgia, serif',System:'system-ui, sans-serif'});
const colors=['utama','gelap','pekat','lembut','garis','aksen','latar'];
function lum(c){const v=c.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722}
export function validasiTema(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==9||!Object.keys(bawaan).every(k=>Object.hasOwn(data,k)))return null;
 const t={};
 for(const k of colors){if(typeof data[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(data[k]))return null;t[k]=data[k].toLowerCase()}
 if(typeof data.font!=='string'||!Object.hasOwn(fonts,data.font)||!Number.isInteger(data.radius)||data.radius<4||data.radius>24)return null;
 if(['utama','gelap','pekat'].some(k=>1.05/(lum(t[k])+.05)<4.5)||['lembut','latar'].some(k=>(lum(t[k])+.05)/(lum('#1e293b')+.05)<4.5))return null;
 return {...t,font:data.font,radius:data.radius};
}
export const cakupanTema=Object.freeze(['website','aplikasi']);
export const validCakupan=s=>cakupanTema.includes(s);
export function cssTema(t,scope='website'){
 if(!validCakupan(scope))throw Error('Cakupan tema tidak valid.');
 t=validasiTema(t)||bawaan;
 const selector=scope==='aplikasi'?'html:root[data-tema="aplikasi"]':'html:root:not([data-tema="aplikasi"])';
 return '@media screen { '+selector+' {'+
 '--warna-utama:'+t.utama+';--warna-gelap:'+t.gelap+';--warna-pekat:'+t.pekat+';--warna-lembut:'+t.lembut+';--warna-garis:'+t.garis+
 ';--panel-aksen:'+t.aksen+';--panel-aksen-terang:'+t.aksen+';--panel-aksen-aktif:'+t.aksen+';--panel-latar:'+t.latar+';--tema-latar:'+t.latar+
 ';--font-tema:'+fonts[t.font]+';--panel-radius:'+t.radius+'px;--panel-radius-kartu:'+(t.radius+2)+'px;} }';
}
export async function bacaTema(db,scope){
 if(!validCakupan(scope))return {ok:false,error:'Pilih Website atau Aplikasi.'};
 const row=await db.prepare("SELECT versi,isi,ms FROM versi_data WHERE scope='tema' AND objek=? ORDER BY versi DESC LIMIT 1").bind(scope).first();
 let tema=bawaan;
 if(row)try{tema=validasiTema(JSON.parse(row.isi))||bawaan}catch{}
 return {ok:true,scope,versi:row?.versi||0,tema,waktu:row?.ms||null};
}
export async function cssPublik(db){
 const {results}=await db.prepare("SELECT objek,isi FROM versi_data v WHERE scope='tema' AND objek IN ('website','aplikasi') AND versi=(SELECT MAX(versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek)").all();
 return results.map(r=>{try{return cssTema(JSON.parse(r.isi),r.objek)}catch{return ''}}).join('\n')||'/* Tema bawaan dari CSS pusat. */';
}
export async function simpanTema(db,b,digest){
 const scope=b.scope;
 if(!validCakupan(scope))return {ok:false,error:'Pilih Website atau Aplikasi.'};
 const tema=b.reset===true?bawaan:validasiTema(b.tema);
 if(!tema||!Number.isSafeInteger(b.versi)||b.versi<0||typeof b.permintaan!=='string'||!/^[a-f0-9-]{36}$/.test(b.permintaan)||b.konfirmasi!==true)return {ok:false,error:'Periksa warna, kontras, font, ukuran dan konfirmasi.'};
 const isi=JSON.stringify(tema),now=Date.now();
 const [x]=await db.batch([
 db.prepare("INSERT OR IGNORE INTO versi_data SELECT 'tema',?,?,?,'super',?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='tema' AND objek=?)=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(scope,b.versi+1,now,isi,b.permintaan,scope,b.versi,digest,now),
 audit(db,admin,'admin','tema_terbit',scope,'berhasil',true)
 ]);
 if(x.meta.changes)return {ok:true,scope,versi:b.versi+1,tema};
 const retry=await db.prepare("SELECT 1 FROM versi_data WHERE scope='tema' AND objek=? AND versi=? AND permintaan=? AND isi=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(scope,b.versi+1,b.permintaan,isi,digest,now).first();
 return retry?{ok:true,scope,versi:b.versi+1,tema}:{ok:false,kode:'KONFLIK_VERSI',error:'Tema atau sesi berubah. Muat ulang pengaturan.'};
}
