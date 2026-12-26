// Identitas BKU dari teks hasil ekstraksi PDF, bukan nama file.
const BULAN=['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
export function identitasBku(teks,{npsn,namaSekolah}={}){
 if(typeof teks!=='string'||teks.length>2000000)throw Error('Teks PDF tidak valid.');
 const lines=teks.split(/\r?\n/),norm=v=>String(v??'').replace(/\s+/g,' ').trim().toUpperCase();
 const awal=lines.slice(0,40).join('\n');
 if(!/B\s*U\s*K\s*U\s+K\s*A\s*S\s+U\s*M\s*U\s*M/i.test(awal))throw Error('Dokumen bukan Buku Kas Umum.');
 const satu=(regex,label)=>{
  const hasil=[...awal.matchAll(regex)].map(m=>m[1].trim());
  if(hasil.length!==1||!hasil[0])throw Error(label+' tidak terbaca atau ambigu.');
  return hasil[0];
 };
 const periode=[...awal.matchAll(/\bBULAN\s*:\s*([A-Z]+)\s+TAHUN\s*:\s*(\d{4})\b/gi)];
 if(periode.length!==1)throw Error('Periode BKU tidak terbaca atau ambigu.');
 const bulan=BULAN.indexOf(periode[0][1].toUpperCase())+1,tahun=Number(periode[0][2]);
 if(!bulan||tahun<2000||tahun>2100)throw Error('Periode BKU tidak valid.');
 const identitas=satu(/^\s*NPSN\s*:\s*(\d{8})(?=\s|$)/gim,'NPSN');
 const sekolah=satu(/^\s*Nama Sekolah\s*:\s*([^\r\n]+)/gim,'Nama sekolah');
 const sumber=satu(/^\s*Sumber Dana\s*:\s*([^\r\n]+)/gim,'Sumber dana');
 if(npsn!==undefined&&String(npsn)!==identitas)throw Error('NPSN tidak cocok.');
 if(namaSekolah!==undefined&&norm(namaSekolah)!==norm(sekolah))throw Error('Nama sekolah tidak cocok.');
 return {npsn:identitas,namaSekolah:sekolah,sumber,bulan,tahun};
}
