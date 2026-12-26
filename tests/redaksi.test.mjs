import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('Humas menyimpan dan mendeteksi konflik pada konten lama', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('humas');
  const b = {
    scope: 'humas',
    pin,
    action: 'operasi_simpan',
    tabel: 'berita',
    versi: '',
    data: { id: crypto.randomUUID(), judul: 'Judul', isi: 'Isi', status: 'Draf' },
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await call(b)).ok, false);
  const r = await call({ ...b, action: 'operasi_baca' });
  assert.equal(r.n, 1);
  assert.equal(r.rows[0].tanggal, new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
  assert.equal((await call({ ...b, data: { ...b.data, id: 'tanggal-tidak-valid', tanggal: '2026-02-30' } })).ok, false);
  b.versi = r.rows[0].versi;
  b.data.status = 'Terbit';
  assert.equal((await call(b)).ok, true);
  assert.equal((await call({ ...b, tabel: 'btk', action: 'operasi_baca' })).ok, false);
  sql.exec('UPDATE akun_pegawai SET humas=2');
  const [view] = (await call({ ...b, action: 'operasi_baca' })).rows;
  assert.equal(view.judul, 'Judul');
  assert.equal(view.isi, undefined);
  assert.equal(view.versi, undefined);
  assert.equal((await call(b)).ok, false);
});
test('Pelayanan Publik memperbarui tindak lanjut dan menghitung IKM lama', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('layanan');
  sql.exec(
    "INSERT INTO pengaduan(id,status) values('x','Diterima');INSERT INTO survei(tahun,u1,u2,u3,u4,u5,u6,u7,u8,u9) values('2026',4,4,4,4,4,4,4,4,4),('2026',1,1,1,1,1,1,1,1,0)",
  );
  const b = { scope: 'layanan', pin, action: 'operasi_baca', tabel: 'pengaduan' };
  const r = await call(b);
  const x = await call({
    ...b,
    action: 'operasi_simpan',
    versi: r.rows[0].versi,
    data: { id: 'x', tanggapan: 'Tinjau', status: 'Diproses' },
  });
  assert.equal(x.ok, true, x.error);
  assert.equal((await call(b)).rows[0].status, 'Diproses');
  const s = await call({ ...b, tabel: 'survei', tahun: 2026 });
  assert.equal(s.ikm.indeks, 100);
  assert.equal(s.dilewati, 1);
});
test('hapus Humas memeriksa versi, arsip atomik dan audit', async (t) => {
  const { call, login, sql } = await sekolah(t);
  const pin = await login('humas');
  sql.exec("INSERT INTO berita(id,judul,status) values('a','Uji','Terbit')");
  const b = { scope: 'humas', pin, action: 'operasi_baca', tabel: 'berita' };
  const {
    rows: [row],
  } = await call(b);
  const d = { ...b, action: 'operasi_hapus', data: { id: row.id }, versi: row.versi };
  assert.equal((await call(d)).ok, false);
  assert.equal((await call({ ...d, konfirmasi: true })).ok, true);
  assert.equal((await call({ ...d, konfirmasi: true })).ok, false);
  assert.equal((await call({ ...b, tabel: 'ringkasan' })).data.berita, 0);
  assert.equal(
    JSON.parse(sql.prepare("SELECT isi FROM versi_data WHERE scope='arsip_humas'").get().isi).judul,
    'Uji',
  );
});

test('pencabutan izin sebelum batch menolak simpan dan hapus Humas serta tindak lanjut Layanan', async (t) => {
  const {call, login, sql, env} = await sekolah(t);
  const humas = await login('humas'), layanan = await login('layanan');
  const batch = env.DB.batch.bind(env.DB);
  const revoke = (query) => {
    env.DB.batch = async stmts => {
      env.DB.batch = batch;
      sql.exec(query);
      return batch(stmts);
    };
  };
  const b = {scope:'humas', pin:humas, action:'operasi_simpan', tabel:'berita', versi:'', data:{id:'uji-cabut',judul:'Uji',isi:'Isi',status:'Draf'}};
  revoke('UPDATE akun_pegawai SET humas=2');
  assert.equal((await call(b)).ok,false);
  assert.equal(sql.prepare("SELECT count(*) n FROM berita WHERE id='uji-cabut'").get().n,0);
  sql.exec('UPDATE akun_pegawai SET humas=1');
  assert.equal((await call(b)).ok,true);
  const row = (await call({...b,action:'operasi_baca'})).rows[0];
  revoke("DELETE FROM akun_sesi WHERE scope='humas'");
  assert.equal((await call({...b,action:'operasi_hapus',versi:row.versi,konfirmasi:true})).ok,false);
  assert.equal(sql.prepare("SELECT count(*) n FROM berita WHERE id='uji-cabut'").get().n,1);
  assert.equal(sql.prepare("SELECT count(*) n FROM versi_data WHERE scope='arsip_humas'").get().n,0);
  sql.exec("INSERT INTO pengaduan(id,status) VALUES('uji-layanan','Diterima')");
  const l = {scope:'layanan',pin:layanan,action:'operasi_baca',tabel:'pengaduan'};
  const entry = (await call(l)).rows[0];
  revoke('UPDATE akun_pegawai SET layanan=2');
  assert.equal((await call({...l,action:'operasi_simpan',versi:entry.versi,data:{id:entry.id,status:'Diproses',tanggapan:'Uji'}})).ok,false);
  assert.equal(sql.prepare("SELECT status FROM pengaduan WHERE id='uji-layanan'").get().status,'Diterima');
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi IN ('buat_berita','hapus_berita','ubah_pengaduan')").get().n,1);
});

test('unggahan redaksi yang ditolak dibersihkan tanpa menghapus media yang berhasil disimpan', async t => {
  const {call,login,sql,env}=await sekolah(t);
  const pin=await login('humas');
  const media=new Map(), removed=[];
  env.MEDIA={
    async put(key,bytes){media.set(key,bytes);},
    async delete(key){removed.push(key);media.delete(key);}
  };
  const foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSioAAAAASUVORK5CYII=';
  const b={scope:'humas',pin,action:'operasi_simpan',tabel:'berita',versi:'',data:{id:'media-berhasil',judul:'Uji',isi:'Isi',status:'Draf',foto}};
  assert.equal((await call(b)).ok,true);
  const saved=[...media.keys()][0];
  assert.ok(saved);
  const batch=env.DB.batch.bind(env.DB);
  env.DB.batch=async stmts=>{
    env.DB.batch=batch;
    sql.exec('UPDATE akun_pegawai SET humas=2');
    return batch(stmts);
  };
  assert.equal((await call({...b,data:{...b.data,id:'media-ditolak'}})).ok,false);
  assert.equal(media.size,1);
  assert.ok(media.has(saved));
  assert.equal(removed.length,1);
  assert.notEqual(removed[0],saved);
  assert.equal(sql.prepare("SELECT count(*) n FROM berita WHERE id='media-ditolak'").get().n,0);
  sql.exec('UPDATE akun_pegawai SET humas=1');
  env.DB.batch=async stmts=>{
    env.DB.batch=batch;
    await batch(stmts);
    throw new Error('Respons transaksi tidak diketahui');
  };
  assert.equal((await call({...b,data:{...b.data,id:'media-tidak-pasti'}})).ok,false);
  const row=sql.prepare("SELECT gambar FROM berita WHERE id='media-tidak-pasti'").get();
  assert.ok(media.has(new URL(row.gambar).searchParams.get('media')));
  assert.equal(removed.length,1);
});

test('unggahan jalur admin lama menolak sesi dicabut dan mempertahankan media yang sudah tersimpan',async t=>{
  const {call,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();
  const media=new Map(), removed=[];
  env.MEDIA={async put(key,bytes){media.set(key,bytes);},async delete(key){removed.push(key);media.delete(key);}};
  const foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSioAAAAASUVORK5CYII=';
  const loginAdmin=async()=>{
    verify('sdn05','admin_login');
    const r=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
    assert.ok(r.token,r.error);return r.token;
  };
  const batch=env.DB.batch.bind(env.DB);
  const cases=[
    {action:'admin_personel_simpan',data:{Nama_Lengkap:'Personel Uji',kelompok:'guru',aktif:true,publik:true,fotoBaru:foto},table:'personel_meta',audit:'simpan_personel'},
    {action:'admin_slider_simpan',data:{judul:'Uji',aktif:true,foto},table:'slider',audit:'simpan_slider'},
    {action:'admin_simpan_berita',data:{judul:'Uji',isi:'Isi uji',gambar:foto},table:'berita',audit:'simpan_berita'}
  ];
  for(const {table,audit,...b} of cases){
    const before=sql.prepare('SELECT count(*) n FROM '+table).get().n;
    const password=await loginAdmin();
    const saved=await call({...b,password});assert.equal(saved.ok,true,saved.error);
    const keys=[...media.keys()];
    assert.equal(sql.prepare('SELECT count(*) n FROM '+table).get().n,before+1);
    env.DB.batch=async stmts=>{
      env.DB.batch=batch;
      sql.exec('DELETE FROM admin_sessions');
      return batch(stmts);
    };
    assert.equal((await call({...b,password})).ok,false);
    assert.equal(sql.prepare('SELECT count(*) n FROM '+table).get().n,before+1);
    assert.deepEqual([...media.keys()],keys);
    assert.equal(sql.prepare('SELECT count(*) n FROM audit_log WHERE aksi=?').get(audit).n,1);
  }
  assert.equal(removed.length,3);
});

test('edit konten admin lama yang sudah dihapus tidak membuat entri baru',async t=>{
  const {call,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  for(const [action,table,data] of [
    ['admin_simpan_berita','berita',{judul:'Uji',isi:'Isi'}],
    ['admin_simpan_pengumuman','pengumuman',{judul:'Uji',isi:'Isi'}],
    ['admin_simpan_kalender','kalender',{judul:'Uji',tanggal_mulai:'2026-12-26'}]
  ]){
    const before=sql.prepare('SELECT count(*) n FROM '+table).get().n;
    assert.equal((await call({action,password,data:{...data,id:'sudah-dihapus'}})).ok,false);
    assert.equal(sql.prepare('SELECT count(*) n FROM '+table).get().n,before);
  }
});


test('Belutmetik menolak penghapusan berita dari versi sebelum perubahan Humas',async t=>{
  const {call,login,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  const pin=await login('humas');
  sql.exec("INSERT INTO berita(id,judul,isi,status) VALUES('lintas-hapus','Awal','Isi','Draf')");
  const {data:[awal]}=await call({action:'admin_list',password,tabel:'berita'});
  const b={scope:'humas',pin,tabel:'berita',action:'operasi_baca'};
  const {rows:[row]}=await call(b);
  assert.ok(awal.versi);
  assert.equal(awal.versi,row.versi);
  assert.equal((await call({...b,action:'operasi_simpan',versi:row.versi,data:{id:row.id,judul:'Perubahan Humas',isi:'Isi',status:'Draf'}})).ok,true);
  const hapus={action:'admin_hapus_berita',password,id:row.id,versi:awal.versi};
  assert.equal((await call(hapus)).kode,'KONFLIK_VERSI');
  assert.equal(sql.prepare("SELECT judul FROM berita WHERE id='lintas-hapus'").get().judul,'Perubahan Humas');
  const {data:[baru]}=await call({action:'admin_list',password,tabel:'berita'});
  assert.equal((await call({...hapus,versi:baru.versi})).ok,true);
  assert.equal(sql.prepare("SELECT count(*) n FROM berita WHERE id='lintas-hapus'").get().n,0);
});


test('Belutmetik dan Humas tidak menimpa perubahan berita dengan versi lama',async t=>{
  const {call,login,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  const pin=await login('humas');
  sql.exec("INSERT INTO berita(id,judul,isi,status) VALUES('lintas-simpan','Awal','Isi','Draf')");
  const {data:[awal]}=await call({action:'admin_list',password,tabel:'berita'});
  const b={scope:'humas',pin,tabel:'berita',action:'operasi_baca'};
  const {rows:[row]}=await call(b);
  assert.equal(awal.versi,row.versi);
  const d={action:'admin_simpan_berita',password,versi:awal.versi,data:{id:row.id,judul:'Belutmetik',isi:'Isi',status:'Draf'}};
  assert.equal((await call(d)).ok,true);
  assert.equal((await call({...b,action:'operasi_simpan',versi:row.versi,data:{id:row.id,judul:'Humas lama',isi:'Isi',status:'Draf'}})).ok,false);
  assert.equal((await call(d)).kode,'KONFLIK_VERSI');
  assert.equal((await call({action:'admin_update',password,tabel:'berita',id:row.id,update:{judul:'Lewati versi'}})).ok,false);
  assert.equal(sql.prepare("SELECT judul FROM berita WHERE id='lintas-simpan'").get().judul,'Belutmetik');
});


test('konflik dua aplikasi pada pengumuman, kalender, dan slider',async t=>{
  const {call,login,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  const pin=await login('humas');
  for(const tabel of ['pengumuman','kalender','slider']){
    const slider=tabel==='slider',id='lintas-'+tabel;
    if(slider)sql.prepare('INSERT INTO slider(id,judul,gambar,urutan,aktif) VALUES(?,?,?,?,?)').run(id,'Awal','https://example.invalid/foto.png',1,1);
    else sql.prepare('INSERT INTO '+tabel+'(id,judul) VALUES(?,?)').run(id,'Awal');
    const baca={action:slider?'admin_slider_list':'admin_list',password,tabel};
    const simpan=slider?'admin_slider_simpan':'admin_simpan_'+tabel;
    const hapus=slider?'admin_slider_hapus':'admin_hapus_'+tabel;
    const {data}=await call(baca),awal=data.find(x=>x.id===id);
    const b={scope:'humas',pin,tabel,action:'operasi_baca'};
    const {rows}=await call(b),row=rows.find(x=>x.id===id);
    assert.ok(awal.versi,tabel);assert.equal(awal.versi,row.versi,tabel);
    const isi={id,judul:'Belutmetik',isi:'Isi',status:'Terbit',sifat:'Biasa',tanggal:'2026-12-26',tanggal_mulai:'2026-12-26',tanggal_selesai:'2026-12-26',urutan:2,aktif:true};
    const d={action:simpan,password,versi:awal.versi,data:isi};
    const saved=await call(d);assert.equal(saved.ok,true,JSON.stringify(saved));
    assert.equal((await call({...b,action:'operasi_simpan',versi:row.versi,data:{...isi,judul:'Humas lama'}})).ok,false,tabel);
    assert.equal((await call(d)).kode,'KONFLIK_VERSI',tabel);
    assert.equal((await call({action:hapus,password,id,versi:awal.versi})).kode,'KONFLIK_VERSI',tabel);
    assert.equal(sql.prepare('SELECT judul FROM '+tabel+' WHERE id=?').get(id).judul,'Belutmetik');
    if(!slider)assert.equal((await call({action:'admin_update',password,tabel,id,update:{judul:'Lewati versi'}})).ok,false);
    const baru=(await call(baca)).data.find(x=>x.id===id);
    assert.equal((await call({action:hapus,password,id,versi:baru.versi})).ok,true,tabel);
    assert.equal(sql.prepare('SELECT count(*) n FROM '+tabel+' WHERE id=?').get(id).n,0,tabel);
    const arsip=sql.prepare("SELECT isi FROM versi_data WHERE scope='arsip_humas'").all().map(x=>JSON.parse(x.isi));
    assert.equal(arsip.filter(x=>x.id===id).length,1,tabel);
    assert.equal(arsip.find(x=>x.id===id).judul,'Belutmetik',tabel);
  }
});


test('perubahan tepat sebelum batch penghapusan Belutmetik tidak menghasilkan arsip palsu',async t=>{
  const {call,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  sql.exec("INSERT INTO berita(id,judul,isi,status) VALUES('balapan-hapus','Awal','Isi','Draf')");
  const {data:[row]}=await call({action:'admin_list',password,tabel:'berita'});
  const batch=env.DB.batch.bind(env.DB);
  env.DB.batch=async stmts=>{
    env.DB.batch=batch;
    sql.exec("UPDATE berita SET judul='Perubahan lain' WHERE id='balapan-hapus'");
    return batch(stmts);
  };
  const hasil=await call({action:'admin_hapus_berita',password,id:row.id,versi:row.versi});
  assert.equal(hasil.kode,'KONFLIK_VERSI');
  assert.equal(sql.prepare("SELECT judul FROM berita WHERE id='balapan-hapus'").get().judul,'Perubahan lain');
  assert.equal(sql.prepare("SELECT count(*) n FROM versi_data WHERE scope='arsip_humas'").get().n,0);
});


test('balapan penyimpanan Belutmetik mempertahankan perubahan lain dan membersihkan foto baru',async t=>{
  const {call,verify,env,sql}=await sekolah(t);
  env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
  const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
  assert.ok(password);
  sql.exec("INSERT INTO berita(id,judul,isi,status) VALUES('balapan-simpan','Awal','Isi','Draf')");
  const {data:[row]}=await call({action:'admin_list',password,tabel:'berita'});
  const media=new Map(),removed=[];
  env.MEDIA={async put(key,bytes){media.set(key,bytes);},async delete(key){removed.push(key);media.delete(key);}};
  const foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSioAAAAASUVORK5CYII=';
  const batch=env.DB.batch.bind(env.DB);
  env.DB.batch=async stmts=>{
    env.DB.batch=batch;
    sql.exec("UPDATE berita SET judul='Perubahan lain' WHERE id='balapan-simpan'");
    return batch(stmts);
  };
  const hasil=await call({action:'admin_simpan_berita',password,versi:row.versi,data:{id:row.id,judul:'Belutmetik lama',isi:'Isi',status:'Draf',gambar:foto}});
  assert.equal(hasil.kode,'KONFLIK_VERSI');
  assert.equal(sql.prepare("SELECT judul FROM berita WHERE id='balapan-simpan'").get().judul,'Perubahan lain');
  assert.equal(media.size,0);
  assert.equal(removed.length,1);
});
