// Kontrak data Rapor PBD 2026. Input berupa matriks sel hasil ekstraksi lokal.
export const indikatorPublik=Object.freeze({'A.1':'Literasi','A.2':'Numerasi','A.3':'Karakter','D.1':'Kualitas pembelajaran','D.4':'Iklim keamanan satuan pendidikan','D.8':'Iklim kebinekaan'});
const teks=v=>String(v??'').trim();
export function nilaiRapor(v){
 const asli=teks(v);
 if(!asli||/^(?:[-–—]|n\/?a|tidak tersedia|tidak ada data)$/i.test(asli))return {nilai:null,satuan:null,asli};
 const m=/^(\d+(?:[,.]\d+)?)\s*(%)?$/.exec(asli);
 if(!m)throw Error('Format nilai tidak dikenali: '+asli);
 const nilai=Number(m[1].replace(',','.'));
 if(!Number.isFinite(nilai)||nilai<0||(m[2]&&nilai>100))throw Error('Nilai di luar rentang.');
 return {nilai,satuan:m[2]?'persen':'skor',asli};
}
export function imporRapor(sheets,{tahun,namaSekolah,konfirmasiIdentitas=false}={}){
 if(!Number.isInteger(tahun)||tahun<2022||tahun>2100||!teks(namaSekolah))throw Error('Identitas sekolah dan tahun wajib.');
 const rows=sheets?.['2. LAPORAN RAPOR'];
 if(!Array.isArray(rows)||rows.length<8||rows.length>10000)throw Error('Sheet laporan tidak valid.');
 const judul=teks(rows[0]?.[0]),norm=s=>teks(s).replace(/\s+/g,' ').toLowerCase();
 if(!norm(judul).includes(norm(namaSekolah))||!new RegExp('\\b'+tahun+'\\b').test(judul))throw Error('Identitas atau tahun laporan tidak cocok.');
 if(!konfirmasiIdentitas)throw Error('Konfirmasi identitas laporan terlebih dahulu.');
 const h=rows[6]||[];
 if(!/kode/i.test(teks(h[0]))||!/indikator/i.test(teks(h[1]))||!/capaian/i.test(teks(h[2]))||!/skor/i.test(teks(h[3]))||!/perubahan/i.test(teks(h[5]))||!/skor/i.test(teks(h[6])))throw Error('Header laporan berbeda dari kontrak 2026.');
 const seen=new Set(),indikator=[];
 for(const row of rows.slice(7)){
  if(!Array.isArray(row))continue;
  const kode=teks(row[0]);
  if(!kode||!Object.hasOwn(indikatorPublik,kode))continue;
  if(/\[CONTOH\]/i.test(row.map(teks).join(' ')))continue;
  if(seen.has(kode))throw Error('Kode indikator ganda: '+kode);
  seen.add(kode);
  indikator.push({kode,nama:indikatorPublik[kode],capaian:teks(row[2]),sekarang:nilaiRapor(row[3]),sebelumnya:nilaiRapor(row[6]),perubahan:teks(row[5])});
 }
 if(!indikator.length)throw Error('Indikator utama tidak ditemukan.');
 return {tahun,indikator,belumTersedia:Object.keys(indikatorPublik).filter(k=>!seen.has(k))};
}
