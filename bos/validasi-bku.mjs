// Validasi data terstruktur hasil ekstraksi BKU. Bukan parser tata letak PDF.
// totalPenerimaan adalah jumlah tercetak, termasuk saldo awal. transaksi tidak mencakup baris saldo awal.
// Rekap pengeluaran masih arus kas bruto, bukan realisasi belanja resmi hingga klasifikasi pajak/SIPLah selesai.
const integer=(v,label)=>{if(!Number.isSafeInteger(v)||v<0)throw Error(label+' harus berupa rupiah bulat nonnegatif.');return v;};
const tambah=(a,b)=>{const n=a+b;if(!Number.isSafeInteger(n))throw Error('Jumlah melampaui batas aman.');return n;};
const periode=(tahun,bulan)=>{if(!Number.isInteger(tahun)||tahun<2000||tahun>2100||!Number.isInteger(bulan)||bulan<1||bulan>12)throw Error('Periode tidak valid.');return tahun+'-'+String(bulan).padStart(2,'0');};
export function validasiBku(doc,{npsn,tahun,sumber}={}){
 if(!/^\d{8}$/.test(String(npsn))||doc?.npsn!==npsn||doc.tahun!==tahun||typeof sumber!=='string'||!sumber.trim()||doc.sumber!==sumber)throw Error('Identitas, tahun atau sumber dana tidak cocok.');
 const bulan=doc.bulan,key=periode(tahun,bulan);
 if(!Array.isArray(doc.transaksi)||doc.transaksi.length>10000)throw Error('Daftar transaksi tidak valid.');
 const awal=integer(doc.saldoAwal,'Saldo awal');
 let saldo=awal,penerimaan=0,pengeluaran=0;
 const kategori=new Map();
 for(const t of doc.transaksi){
  const masuk=integer(t.penerimaan,'Penerimaan'),keluar=integer(t.pengeluaran,'Pengeluaran');
  if(masuk>0&&keluar>0)throw Error('Satu baris tidak boleh memiliki dua arus transaksi.');
  if(masuk===0&&keluar===0&&!/^(Bunga Bank|Pajak Bunga)$/i.test(String(t.uraian||'').trim()))throw Error('Baris nol tidak dikenali.');
  saldo=tambah(saldo,masuk)-keluar;
  if(saldo<0||saldo!==integer(t.saldo,'Saldo transaksi'))throw Error('Saldo transaksi tidak cocok.');
  penerimaan=tambah(penerimaan,masuk);pengeluaran=tambah(pengeluaran,keluar);
  if(keluar){
   const kode=typeof t.kategori==='string'&&/^[A-Za-z0-9._-]{1,40}$/.test(t.kategori)?t.kategori:'tidak-terpetakan';
   kategori.set(kode,tambah(kategori.get(kode)||0,keluar));
  }
 }
 if(saldo!==integer(doc.saldoAkhir,'Saldo akhir')||tambah(awal,penerimaan)!==integer(doc.totalPenerimaan,'Total penerimaan tercetak')||pengeluaran!==integer(doc.totalPengeluaran,'Total pengeluaran'))throw Error('Total atau saldo akhir tidak cocok.');
 return {tahun,bulan,periode:key,sumber,saldoAwal:awal,saldoAkhir:saldo,penerimaan,pengeluaran,kategori:Object.fromEntries(kategori)};
}
export function rekapBku(docs,identitas){
 if(!Array.isArray(docs)||docs.length>12)throw Error('Cakupan bulan tidak valid.');
 const seen=new Set(),kategori=new Map(),hasil=[];
 let penerimaan=0,pengeluaran=0;
 for(const doc of docs){
  const r=validasiBku(doc,identitas);
  if(seen.has(r.bulan))throw Error('Bulan ganda; pilih satu revisi aktif.');
  seen.add(r.bulan);hasil.push(r);
  penerimaan=tambah(penerimaan,r.penerimaan);pengeluaran=tambah(pengeluaran,r.pengeluaran);
  for(const [k,v] of Object.entries(r.kategori))kategori.set(k,tambah(kategori.get(k)||0,v));
 }
 hasil.sort((a,b)=>a.bulan-b.bulan);
 for(let i=1;i<hasil.length;i++)if(hasil[i].bulan===hasil[i-1].bulan+1&&hasil[i].saldoAwal!==hasil[i-1].saldoAkhir)throw Error('Saldo antarbulan tidak cocok.');
 return {tahun:identitas.tahun,sumber:identitas.sumber,penerimaan,pengeluaran,kategori:Object.fromEntries(kategori),bulanTersedia:[...seen].sort((a,b)=>a-b),bulanBelumTersedia:Array.from({length:12},(_,i)=>i+1).filter(b=>!seen.has(b)),lengkap:seen.size===12};
}
