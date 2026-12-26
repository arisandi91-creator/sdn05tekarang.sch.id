(() => {
  const root = document.getElementById('profil-editor'), load = document.getElementById('profil-muat'), msg = document.getElementById('profil-pesan');
  if (!root || !load || !msg) return;
  const fields = {
    namaSekolah:'Nama sekolah', subjudul:'Wilayah sekolah', lokasiSingkat:'Lokasi singkat', npsn:'NPSN',
    jenjangStatus:'Jenjang dan status', nilaiAkreditasi:'Akreditasi', skPendirian:'SK pendirian', tahunBerdiri:'Tanggal berdiri',
    infrastruktur:'Infrastruktur', alamat:'Alamat lengkap', koordinat:'Koordinat (lintang, bujur)', motto:'Motto sekolah',
    linkFacebook:'Tautan Facebook', handleFacebook:'Nama akun Facebook', linkInstagram:'Tautan Instagram', handleInstagram:'Nama akun Instagram',
    linkYouTube:'Tautan YouTube', handleYouTube:'Nama akun YouTube'
  };
  const make = (p,tag,text='') => {const n=document.createElement(tag);n.textContent=text;p.append(n);return n;};
  const api = (action,b={}) => adminApi(action,{...b,password:getPassword()});
  function render(r) {
    const initial = r.data || window.DATA_SEKOLAH;
    let versi=r.versi, retry=null;
    root.replaceChildren();root.hidden=false;
    const f=make(root,'form'), group=make(f,'div');group.className='grid-2';
    const inputs={};
    for(const [k,label] of Object.entries(fields)){
      const i=make(make(group,'label',label),['alamat','motto','infrastruktur'].includes(k)?'textarea':'input');
      i.name=k;i.value=initial[k]??'';i.required=!/^(link|handle)/.test(k);inputs[k]=i;
      if(k.startsWith('link'))i.type='url';
    }
    make(f,'h3','Sarana dan Prasarana');
    const list=make(f,'div');
    function row(x={nama:'',jumlah:0,satuan:''}){
      const item=make(list,'div');item.className='grid-2';
      for(const [k,label] of [['nama','Nama sarana'],['jumlah','Jumlah'],['satuan','Satuan']]){
        const i=make(make(item,'label',label),'input');i.name=k;i.value=x[k];i.required=true;
        if(k==='jumlah'){i.type='number';i.min=0;i.max=100000;i.step=1;}
      }
      const del=make(item,'button','Hapus baris');del.type='button';del.className='btn-ubah';del.onclick=()=>{item.remove();ubah();};
    }
    for(const x of initial.sarpras||[])row(x);
    const add=make(f,'button','Tambah sarana');add.type='button';add.className='btn kecil';add.onclick=()=>{if(list.children.length<100){row();ubah();}};
    const preview=make(f,'section');preview.className='box-form-berita';
    const label=make(f,'label','Saya telah memeriksa data publik.');const confirmInput=make(label,'input');confirmInput.type='checkbox';confirmInput.required=true;
    const save=make(f,'button','Simpan dan terbitkan');save.type='submit';save.className='btn';
    function values(){
      return {...Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()])),sarpras:[...list.children].map(n=>({nama:n.querySelector('[name=nama]').value.trim(),jumlah:Number(n.querySelector('[name=jumlah]').value),satuan:n.querySelector('[name=satuan]').value.trim()}))};
    }
    function ubah(){
      confirmInput.checked=false;
      const x=values();preview.replaceChildren();make(preview,'h3','Pratinjau data publik');
      for(const [k,t] of Object.entries(fields))make(preview,'p',t+': '+(x[k]||'—'));
      for(const s of x.sarpras)make(preview,'p',s.nama+' — '+s.jumlah+' '+s.satuan);
    }
    f.oninput=e=>{if(e.target!==confirmInput)ubah();};ubah();
    f.onsubmit=async e=>{
      e.preventDefault();if(!confirmInput.checked)return;
      const data=values(),key=JSON.stringify([versi,data]);if(retry?.key!==key)retry={key,id:crypto.randomUUID()};
      const controls=[...f.querySelectorAll('input,textarea,button')];controls.forEach(n=>n.disabled=true);load.disabled=true;msg.textContent='Menyimpan…';
      try{const saved=await api('admin_profil_simpan',{data,versi,permintaan:retry.id,konfirmasi:true});versi=saved.versi;retry=null;confirmInput.checked=false;msg.textContent='Profil tersimpan · Versi '+versi+'.';}
      catch(err){msg.textContent=err.message+' Isian tetap tersedia.';}
      finally{controls.forEach(n=>n.disabled=false);load.disabled=false;}
    };
  }
  load.onclick=async()=>{
    if(root.childElementCount&&!confirm('Muat ulang dan abaikan isian yang belum tersimpan?'))return;
    load.disabled=true;msg.textContent='Memuat…';
    try{const r=await api('admin_profil_baca');render(r);msg.textContent=r.versi?'Versi '+r.versi:'Data awal website · Belum diterbitkan dari Belutmetik.';}
    catch(e){msg.textContent=e.message;}finally{load.disabled=false;}
  };
})();
