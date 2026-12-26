// Model pemindahbukuan internal yang sudah dinormalisasi. Tidak mengasumsikan bentuk baris PDF ARKAS.
const angka=(n)=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Nominal tidak valid.');return n;};
const jumlah=(a,b)=>angka(a+b);
export function rekonsiliasiKas({awal,akhir,transaksi}={}){
 if(!awal||!akhir||!Array.isArray(transaksi)||transaksi.length>20000)throw Error('Data kas tidak lengkap.');
 let bank=angka(awal.bank),tunai=angka(awal.tunai),danaBos=0,belanja=0,penerimaanLain=0,pengembalian=0,pajakMasuk=0,pajakKeluar=0;
 const kategori=new Map();
 for(const t of transaksi){
  const n=angka(t.nominal);
  if(!n)throw Error('Nominal transaksi harus positif.');
  if(t.jenis==='tarik_tunai'){bank=angka(bank-n);tunai=jumlah(tunai,n);continue;}
  if(t.jenis==='setor_tunai_internal'){tunai=angka(tunai-n);bank=jumlah(bank,n);continue;}
  if(!['bank','tunai'].includes(t.kanal))throw Error('Kanal kas tidak dikenali.');
  let arah;
  switch(t.jenis){
   case 'dana_bos': danaBos=jumlah(danaBos,n);arah=1;break;
   case 'belanja': {
    const k=t.kategori;
    if(typeof k!=='string'||!/^[A-Za-z0-9._-]{1,40}$/.test(k))throw Error('Kategori belanja tidak terverifikasi.');
    belanja=jumlah(belanja,n);kategori.set(k,jumlah(kategori.get(k)||0,n));arah=-1;break;
   }
   case 'penerimaan_lain':penerimaanLain=jumlah(penerimaanLain,n);arah=1;break;
   case 'pengembalian_dana':pengembalian=jumlah(pengembalian,n);arah=-1;break;
   case 'pajak_terima':pajakMasuk=jumlah(pajakMasuk,n);arah=1;break;
   case 'pajak_setor':pajakKeluar=jumlah(pajakKeluar,n);arah=-1;break;
   default:throw Error('Klasifikasi belum terverifikasi.');
  }
  if(t.kanal==='bank')bank=angka(bank+arah*n);else tunai=angka(tunai+arah*n);
 }
 if(bank!==angka(akhir.bank)||tunai!==angka(akhir.tunai))throw Error('Saldo bank atau tunai tidak cocok.');
 return {danaBos,belanja,penerimaanLain,pengembalian,pajakMasuk,pajakKeluar,kategori:Object.fromEntries(kategori),saldoAkhir:jumlah(bank,tunai)};
}
