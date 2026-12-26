(() => {
  const q = id => document.getElementById(id);
  const DAFTAR = {
    es_kamus: ['Jenis surat & template', [['Nama_Jenis_Surat', 'Nama jenis surat'], ['Kode_Jenis', 'Kode singkat'], ['Kode_Klasifikasi', 'Kode klasifikasi'],
      ['Kategori_Form', 'Bentuk isian', ['UMUM', 'PEGAWAI', 'SISWA', 'MUTASI', 'UNDANGAN', 'KHUSUS']], ['ID_Template_Docs', 'Link atau ID Google Docs template'],
      ['Keterangan_Aturan', 'Keterangan'], ['Aktif', 'Aktif', ['YA', 'TIDAK']]]],
    es_pegawai: ['Guru & tenaga kependidikan', [['Nama_Lengkap', 'Nama lengkap'], ['NIP_NUPTK', 'NIP / NUPTK'], ['Pangkat_Golongan', 'Pangkat / golongan'],
      ['Jabatan', 'Jabatan'], ['Status_Aktif', 'Aktif', ['YA', 'TIDAK']]]],
    es_atur: ['Pengaturan sistem', [['Value', 'Isi']]]
  };
  const buat = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const btn = (label, fn) => buat('button', {type:'button', className:'px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer',textContent:label,onclick:fn});
  let isi = {};
  const views = {};
  async function kirim(data) {
    const r = await fetch(API,{method:'POST',body:JSON.stringify({...data,pin:PIN_AKTIF})});
    const h = await r.json();
    if (!r.ok || h.ok === false) throw Error(h.error || 'Permintaan gagal.');
    return h;
  }
  async function muat() {
    isi = await kirim({action:'es_master'});
    Object.values(views).forEach(v=>v.render());
  }
  function panel(nama,label,keys) {
    const tombol = btn(label, async()=>{
      pilihTab(nama);
      tampilLoading(true,'Memuat data...');
      try { await muat(); } catch(e) { tampilAlert(e.message,'error'); }
      finally { tampilLoading(false); }
    });
    tombol.id='tab-btn-'+nama;
    tombol.className='tab-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap text-slate-700 cursor-pointer';
    q('tab-btn-arsip').parentElement.append(tombol);
    const section=buat('section',{id:'panel-'+nama,className:'tab-panel hidden space-y-6'});
    document.querySelector('main').append(section);
    if(keys.length===1){section.append(bagian(keys[0]));return;}
    const nav=buat('div',{className:'flex flex-wrap gap-2'});
    nav.setAttribute('aria-label','Kategori data master');
    const items=keys.map(k=>{
      const content=bagian(k);
      const button=btn(k==='es_kamus'?'Jenis Surat & Template':'Guru & Tendik',()=>pilih(k));
      nav.append(button);
      return {k,content,button};
    });
    function pilih(k){
      for(const item of items){
        const aktif=item.k===k;
        item.content.hidden=!aktif;
        item.content.classList.toggle('hidden',!aktif);
        item.button.className='px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer '+(aktif?'bg-tema text-white':'border border-slate-200 bg-white text-slate-700');
        item.button.setAttribute('aria-pressed',String(aktif));
      }
    }
    section.append(nav,...items.map(x=>x.content));
    pilih(keys[0]);
  }
  function bagian(tabel) {
    const [judul,kolom]=DAFTAR[tabel], master=tabel!=='es_atur';
    const box=buat('div',{className:'bg-white rounded-2xl border border-slate-200 p-5 space-y-4'});
    const header=buat('div',{className:'flex flex-wrap items-center justify-between gap-2'});
    header.append(buat('h2',{className:'text-base font-extrabold',textContent:judul}));
    const cari=buat('input',{className:'input-baku max-w-xs text-xs',placeholder:'Cari data...'});
    cari.setAttribute('aria-label','Cari '+judul);
    header.append(cari);
    if(master&&tabel!=='es_pegawai')header.append(btn('Tambah',()=>edit(null)));
    box.append(header);
    if(tabel==='es_atur'){const note=buat('p',{className:'text-xs text-slate-600',textContent:'Nama, NIP dan pangkat kepala sekolah mengikuti master personel aktif di Belutmetik.'});box.append(note);}
    const form=buat('form',{className:'border border-slate-200 rounded-xl p-4 space-y-3',hidden:true});
    const judulForm=buat('h3',{className:'font-bold text-sm'});
    form.append(judulForm);
    let id='';
    const input={};
    for(const [k,label,opsi] of kolom){
      const el=buat(opsi?'select':'input',{className:'input-baku'});
      opsi?.forEach(o=>el.add(new Option(o)));
      input[k]=el;
      const l=buat('label',{className:'block text-xs font-bold text-slate-700',textContent:label});
      l.append(el);form.append(l);
    }
    const actions=buat('div',{className:'flex gap-2'});
    actions.append(buat('button',{type:'submit',className:'bg-tema text-white font-bold text-sm px-4 py-2 rounded-xl',textContent:'Simpan'}),btn('Batal',()=>{form.hidden=true;}));
    form.append(actions);box.append(form);
    const scroll=buat('div',{className:'overflow-x-auto'});
    const table=buat('table',{className:'w-full text-left border-collapse text-xs'});
    const fields=master?kolom:[['Key','Pengaturan'],['Value','Isi']];
    const tr=buat('tr',{className:'border-b border-slate-200 text-slate-500'});
    for(const label of [...fields.map(x=>x[1]),'Aksi'])tr.append(buat('th',{className:'py-3 px-3 whitespace-nowrap',textContent:label}));
    const thead=buat('thead');thead.append(tr);
    const tbody=buat('tbody',{className:'divide-y divide-slate-100'});
    table.append(thead,tbody);scroll.append(table);box.append(scroll);
    function edit(r){
      id=r?.id||'';
      judulForm.textContent=r?'Edit '+(r.Nama_Jenis_Surat||r.Nama_Lengkap||r.Key):'Tambah data';
      for(const [k,,opsi] of kolom)input[k].value=r?.[k]??(opsi?opsi[0]:'');
      form.hidden=false;form.scrollIntoView({block:'nearest'});
    }
    async function jalankan(data){
      tampilLoading(true,'Menyimpan...');
      try{
        await kirim({tabel,...data});
        form.hidden=true;
        await muat();
        muatDataAwal(true);
        tampilAlert('Tersimpan.','sukses');
      }catch(e){tampilAlert(e.message,'error');}
      finally{tampilLoading(false);}
    }
    form.onsubmit=e=>{e.preventDefault();jalankan({action:'es_master_simpan',id,data:Object.fromEntries(kolom.map(([k])=>[k,input[k].value]))});};
    function render(){
      const rows=(isi[tabel]||[]).filter(r=>fields.some(([k])=>String(r[k]??'').toLowerCase().includes(cari.value.toLowerCase())));
      tbody.replaceChildren();
      if(!rows.length){const r=buat('tr');r.append(buat('td',{colSpan:fields.length+1,className:'py-6 text-center text-slate-500',textContent:'Tidak ada data.'}));tbody.append(r);}
      for(const r of rows){
        const row=buat('tr',{className:'hover:bg-slate-50'});
        for(const [k] of fields)row.append(buat('td',{className:'py-3 px-3',textContent:String(r[k]??'')}));
        const cell=buat('td',{className:'py-3 px-3 whitespace-nowrap'});
        if(tabel==='es_pegawai'){const a=buat('a',{href:'https://sdn05tekarang.sch.id/belutmetik.html',textContent:'Kelola di Belutmetik'});cell.append(a);}else cell.append(btn('Edit',()=>edit(r)));
        if(master&&tabel!=='es_pegawai')cell.append(btn('Hapus',()=>{if(confirm('Hapus '+(r.Nama_Jenis_Surat||r.Nama_Lengkap)+'?'))jalankan({action:'es_master_hapus',id:r.id});}));
        row.append(cell);tbody.append(row);
      }
    }
    cari.oninput=render;views[tabel]={render};return box;
  }
  panel('master','Data Master',['es_kamus','es_pegawai']);
  panel('atur','Pengaturan',['es_atur']);
  const keamanan=buat('form',{className:'bg-white rounded-2xl border border-slate-200 p-5 space-y-4'});
  keamanan.append(buat('h2',{className:'text-base font-extrabold',textContent:'Ganti kata sandi'}));
  const sandi={};
  for(const [k,label] of [['password_lama','Kata sandi saat ini'],['password_baru','Kata sandi baru'],['konfirmasi','Konfirmasi kata sandi baru']]){
    const l=buat('label',{className:'block text-xs font-bold text-slate-700',textContent:label}),i=buat('input',{type:'password',className:'input-baku',required:true,maxLength:1024,autocomplete:k==='password_lama'?'current-password':'new-password'});if(k!=='password_lama')i.minLength=8;sandi[k]=i;l.append(i);keamanan.append(l);
  }
  const simpan=buat('button',{type:'submit',className:'bg-tema text-white font-bold text-sm px-4 py-2 rounded-xl',textContent:'Ganti kata sandi'}),pesan=buat('p',{className:'text-sm text-slate-600'});pesan.setAttribute('role','status');keamanan.append(simpan,pesan);
  keamanan.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(Object.entries(sandi).map(([k,i])=>[k,i.value]));if(d.password_baru!==d.konfirmasi||d.password_baru.length<8||d.password_baru===d.password_lama||d.password_baru!==d.password_baru.trim()){pesan.textContent='Kata sandi baru minimal 8 karakter, berbeda dari yang lama, tanpa spasi di awal/akhir, dan konfirmasi harus sama.';return;}simpan.disabled=true;try{await kirim({action:'esurat_ganti_password',...d});keamanan.reset();sessionStorage.removeItem('esurat_session_sdn05tekarang');location.reload();}catch(x){pesan.textContent=x.message;}finally{simpan.disabled=false;}};
  q('panel-atur').append(keamanan);
})();
