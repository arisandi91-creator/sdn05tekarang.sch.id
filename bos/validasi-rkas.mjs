// Kontrak RKAS per Tahap setelah ekstraksi tabel PDF. Angka rupiah bulat.
const rp=(n)=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Nominal RKAS tidak valid.');return n;};
const add=(a,b)=>rp(a+b);
const norm=v=>String(v??'').trim().replace(/\s+/g,' ').toUpperCase();
const angka=r=>{const total=rp(r.total),tahap1=rp(r.tahap1),tahap2=rp(r.tahap2);if(add(tahap1,tahap2)!==total)throw Error('Jumlah tahap tidak sesuai.');return {total,tahap1,tahap2};};
const nol=()=>({total:0,tahap1:0,tahap2:0});
const gabung=(a,b)=>({total:add(a.total,b.total),tahap1:add(a.tahap1,b.tahap1),tahap2:add(a.tahap2,b.tahap2)});
const sama=(a,b)=>a.total===b.total&&a.tahap1===b.tahap1&&a.tahap2===b.tahap2;
export function identitasRkas(teks,{npsn,namaSekolah}={}){
 if(typeof teks!=='string'||teks.length>2000000)throw Error('Teks RKAS tidak valid.');
 const h=teks.split(/\r?\n/).slice(0,40).join('\n');
 if(!/KERTAS\s+KERJA\s+RENCANA\s+KEGIATAN\s+DAN\s+ANGGARAN\s+SEKOLAH\s*\(RKAS\)\s+PER\s+TAHAP/i.test(h))throw Error('Pilih RKAS per Tahap, bukan tahunan, triwulan atau bulanan.');
 const one=(re,label)=>{const m=[...h.matchAll(re)];if(m.length!==1)throw Error(label+' tidak terbaca atau ambigu.');return m[0][1].trim();};
 const id=one(/^\s*NPSN\s*:\s*(\d{8})\s*$/gim,'NPSN'),sekolah=one(/^\s*Nama Sekolah\s*:\s*([^\r\n]+)$/gim,'Nama sekolah');
 const tahun=Number(one(/TAHUN\s+ANGGARAN\s*:\s*(\d{4})\b/gi,'Tahun'));
 const tahap=one(/^\s*Tahap\s*:\s*([^\r\n]+)$/gim,'Tahap');
 if(!/^(?:I|1)\s+DAN\s+(?:II|2)$/i.test(tahap)||tahun<2000||tahun>2100||!namaSekolah||String(npsn)!==id||norm(sekolah)!==norm(namaSekolah))throw Error('Identitas atau cakupan tahap tidak sesuai.');
 return {npsn:id,namaSekolah:sekolah,tahun,tahap:[1,2]};
}
export function validasiRkas(doc,{npsn,namaSekolah,tahun,sumber}={}){
 if(!doc||!npsn||doc.npsn!==npsn||!namaSekolah||norm(doc.namaSekolah)!==norm(namaSekolah)||doc.tahun!==tahun||!Number.isInteger(tahun)||tahun<2000||tahun>2100||typeof sumber!=='string'||!sumber.trim()||doc.sumber!==sumber)throw Error('Identitas RKAS tidak sesuai.');
 if(doc.halamanLengkap!==true||doc.tabelValid!==true||!Array.isArray(doc.baris)||!doc.baris.length||doc.baris.length>30000)throw Error('Dokumen atau tabel tidak lengkap.');
 const nodes=new Map(),stack=[],kategori=new Map();let total=nol();
 for(const r of doc.baris){
  if(typeof r.kode!=='string'||!/^\d{2}(?:\.\d{2}){0,2}$/.test(r.kode))throw Error('Kode program tidak valid.');
  const level=r.kode.split('.').length,v=angka(r);
  if(r.jenis==='kelompok'){
   if(nodes.has(r.kode))throw Error('Kode kelompok ganda.');
   while(stack.length>=level)stack.pop();
   if(stack.length!==level-1||level>1&&r.kode.split('.').slice(0,-1).join('.')!==stack.at(-1).kode)throw Error('Hierarki RKAS tidak lengkap.');
   const node={kode:r.kode,v,anak:nol(),jumlahAnak:0};nodes.set(r.kode,node);
   if(stack.length){const p=stack.at(-1);p.anak=gabung(p.anak,v);p.jumlahAnak++;}
   stack.push(node);
  }else if(r.jenis==='rincian'){
   if(level!==3||stack.length!==3||stack.at(-1).kode!==r.kode||typeof r.rekening!=='string'||!/^\d+(?:\.\d+)+$/.test(r.rekening))throw Error('Rincian tidak memiliki induk atau rekening valid.');
   const p=stack.at(-1);p.anak=gabung(p.anak,v);p.jumlahAnak++;
   total=gabung(total,v);
   const k=r.kode.split('.')[0];kategori.set(k,gabung(kategori.get(k)||nol(),v));
  }else throw Error('Jenis baris tidak dikenali.');
 }
 for(const n of nodes.values())if(!n.jumlahAnak||!sama(n.v,n.anak))throw Error('Subtotal kelompok tidak cocok: '+n.kode);
 if(!sama(total,angka(doc.totalBelanja)))throw Error('Total belanja tidak cocok.');
 const penerimaan=rp(doc.totalPenerimaan);
 return {tahun,sumber,penerimaan,belanja:total,kategori:Object.fromEntries(kategori),selisih:penerimaan-total.total};
}
