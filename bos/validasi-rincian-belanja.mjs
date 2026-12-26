// Validasi tabel Buku Pembantu Rincian Objek Belanja setelah ekstraksi PDF.
const rupiah=(v,label)=>{if(!Number.isSafeInteger(v)||v<0)throw Error(label+' tidak valid.');return v;};
const sum=(a,b)=>rupiah(a+b,'Jumlah');
const BULAN=['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
const norm=v=>String(v??'').trim().replace(/\s+/g,' ').toUpperCase();
export function identitasBelanja(teks,{npsn,namaSekolah}={}){
 if(typeof teks!=='string'||teks.length>2000000)throw Error('Teks dokumen tidak valid.');
 const h=teks.split(/\r?\n/).slice(0,30).join('\n');
 if(!/BUKU\s+PEMBANTU\s+RINCIAN\s+OBJEK\s+BELANJA/i.test(h))throw Error('Jenis dokumen tidak sesuai.');
 const one=(re,label)=>{const a=[...h.matchAll(re)];if(a.length!==1)throw Error(label+' tidak terbaca atau ambigu.');return a[0];};
 const p=one(/^\s*Bulan\s+([A-Z]+)\s+Tahun\s+(\d{4})\s*$/gim,'Periode');
 const bulan=BULAN.indexOf(norm(p[1]))+1,tahun=Number(p[2]);
 const id=one(/^\s*NPSN\s*:\s*(\d{8})\s*$/gim,'NPSN')[1];
 const sekolah=one(/^\s*Nama Sekolah\s*:\s*([^\r\n]+)$/gim,'Sekolah')[1].trim();
 if(!bulan||tahun<2000||tahun>2100||String(npsn)!==id||!namaSekolah||norm(sekolah)!==norm(namaSekolah))throw Error('Identitas sekolah atau periode tidak sesuai.');
 const raw=one(/^\s*Anggaran Belanja\s*:\s*Rp\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)\s*$/gim,'Anggaran belanja')[1];
 return {npsn:id,namaSekolah:sekolah,tahun,bulan,anggaran:rupiah(Number(raw.replace(/\./g,'')),'Anggaran')};
}
export function validasiBelanja(doc,{npsn,tahun,sumber,namaSekolah}={}){
 if(!doc||!npsn||doc.npsn!==npsn||!namaSekolah||norm(doc.namaSekolah)!==norm(namaSekolah)||doc.tahun!==tahun||!Number.isInteger(tahun)||tahun<2000||tahun>2100||!Number.isInteger(doc.bulan)||doc.bulan<1||doc.bulan>12)throw Error('Identitas atau periode tidak cocok.');
 if(typeof sumber!=='string'||!sumber.trim()||doc.sumber!==sumber||doc.konfirmasiSumber!==true)throw Error('Konfirmasi sumber dan cakupan diperlukan.');
 if(doc.halamanLengkap!==true||doc.tabelValid!==true||!Array.isArray(doc.baris)||doc.baris.length>20000)throw Error('Dokumen belum lengkap atau tabel tidak valid.');
 const anggaran=rupiah(doc.anggaran,'Anggaran');
 let total=0;
 const interval=[];
 for(const r of doc.baris){
  const d=/^(\d{2})-(\d{2})-(\d{4})$/.exec(String(r.tanggal));
  if(!d||Number(d[2])!==doc.bulan||Number(d[3])!==tahun||Number(d[1])<1||Number(d[1])>new Date(Date.UTC(tahun,doc.bulan,0)).getUTCDate())throw Error('Tanggal transaksi tidak sesuai periode.');
  if(typeof r.noBku!=='string'||!r.noBku.trim()||typeof r.uraian!=='string'||!r.uraian.trim())throw Error('Baris belanja tidak lengkap.');
  const nilai=rupiah(r.realisasi,'Realisasi'),akhir=rupiah(r.jumlah,'Akumulasi'),sisa=rupiah(r.sisa,'Sisa');
  if(!nilai||akhir<nilai||akhir>anggaran||anggaran-akhir!==sisa)throw Error('Akumulasi atau sisa tidak konsisten.');
  total=sum(total,nilai);interval.push([akhir-nilai,akhir]);
 }
 interval.sort((a,b)=>a[0]-b[0]);
 let posisi=0;
 for(const [a,b] of interval){if(a!==posisi)throw Error('Rantai akumulasi terputus atau tumpang tindih.');posisi=b;}
 if(posisi!==total)throw Error('Total akumulasi berbeda.');
 if(doc.baris.length===0){if(doc.totalTercetak!=null&&doc.totalTercetak!==0)throw Error('Total bulan nihil tidak cocok.');}
 else if(rupiah(doc.totalTercetak,'Total tercetak')!==total)throw Error('Total realisasi tidak cocok.');
 return {tahun,bulan:doc.bulan,sumber,realisasi:total,jumlahBaris:doc.baris.length,kategoriTerverifikasi:false};
}
export function rekapBelanja(docs,identitas){
 if(!Array.isArray(docs)||docs.length>12)throw Error('Daftar bulan tidak valid.');
 const bulan=new Map();let realisasi=0;
 for(const doc of docs){const r=validasiBelanja(doc,identitas);if(bulan.has(r.bulan))throw Error('Bulan ganda; pilih satu versi aktif.');bulan.set(r.bulan,r);realisasi=sum(realisasi,r.realisasi);}
 return {tahun:identitas.tahun,sumber:identitas.sumber,realisasi,bulan:Array.from({length:12},(_,i)=>({bulan:i+1,realisasi:bulan.get(i+1)?.realisasi??null})),lengkap:bulan.size===12};
}
