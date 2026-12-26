(() => {
 const q=id=>document.getElementById(id),root=q('tema-editor'),msg=q('tema-pesan'),load=q('tema-muat'),scopeSelect=q('tema-cakupan');
 if(!root||!load||!scopeSelect)return;
 const names={utama:'Warna utama',gelap:'Warna gelap / sidebar',pekat:'Warna pekat',lembut:'Warna lembut',garis:'Warna garis',aksen:'Warna aksen',latar:'Latar halaman'};
 const defaultTheme={utama:'#b91c1c',gelap:'#991b1b',pekat:'#450a0a',lembut:'#fef2f2',garis:'#fecaca',aksen:'#d4a72c',latar:'#f8fafc',font:'Inter',radius:10};
 const fonts={Inter:'Inter, system-ui, sans-serif',Arial:'Arial, sans-serif',Georgia:'Georgia, serif',System:'system-ui, sans-serif'};
 const make=(parent,tag,text='')=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const api=(action,b={})=>adminApi(action,{...b,password:sessionStorage.sdn05_admin_session});
 let seq=0;
 const labels={website:'Website',aplikasi:'Aplikasi'};
 function render(data){
  const scope=data.scope;let versi=data.versi;root.replaceChildren();root.hidden=false;
  const form=make(root,'form');form.id='tema-form';
  const controls={};const grid=make(form,'div');grid.className='grid-2';
  for(const [key,label] of Object.entries(names)){
   const l=make(grid,'label',key==='gelap'&&scope==='website'?'Warna gelap':label),i=make(l,'input');i.type='color';i.name=key;i.value=data.tema[key];controls[key]=i;
  }
  const font=make(make(grid,'label','Font'),'select');font.name='font';for(const f of Object.keys(fonts))make(font,'option',f).value=f;font.value=data.tema.font;controls.font=font;
  const radius=make(make(grid,'label','Sudut kontrol (px)'),'input');radius.type='number';radius.name='radius';radius.min=4;radius.max=24;radius.required=true;radius.value=data.tema.radius;controls.radius=radius;
  const preview=make(form,'div');preview.style.cssText='margin:16px 0;border:1px solid #cbd5e1;overflow:hidden';
  const header=make(preview,'div',scope==='website'?'SDN 05 Tekarang · Pratinjau website':'Belutmetik · Pratinjau aplikasi');header.style.cssText='padding:12px;color:white;font-weight:700';
  const row=make(preview,'div');row.style.cssText='display:flex;min-height:110px';
  const side=make(row,'div',scope==='website'?'Beranda · Profil · Berita':'Ringkasan · Data · Laporan');side.style.cssText='width:38%;padding:12px;color:white;font-weight:700;overflow-wrap:anywhere';if(scope==='website'){row.style.flexDirection='column';side.style.width='100%'}
  const main=make(row,'div');main.style.cssText='flex:1;min-width:0;padding:12px;color:#1e293b';
  const card=make(main,'div','Ringkasan');card.style.cssText='padding:10px;background:white;border:1px solid';
  const sample=make(card,'span','Contoh tombol');sample.style.cssText='display:block;padding:7px;color:white;margin-top:6px;text-align:center';
  function values(){return Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,k==='radius'?Number(v.value):v.value]))}
  function previewNow(){const t=values();preview.style.fontFamily=fonts[t.font];preview.style.borderRadius=t.radius+'px';header.style.background=t.utama;header.style.borderBottom='3px solid '+t.aksen;side.style.background=t.gelap;main.style.background=t.latar;card.style.borderColor=t.garis;card.style.borderRadius=(t.radius+2)+'px';sample.style.background=t.utama;sample.style.borderRadius=t.radius+'px'}
  form.oninput=previewNow;previewNow();
  const info=make(form,'p','Hanya memengaruhi Tema '+labels[scope]+'. Pratinjau tidak mengubah halaman lain. Setelah terbit, muat ulang setelah cache diperbarui (hingga 5 menit). Cetak resmi tidak diubah.');
  const save=make(form,'button','Simpan dan terapkan');save.type='submit';save.className='btn';
  const reset=make(form,'button','Pratinjau tema awal');reset.type='button';reset.className='btn kecil';reset.onclick=()=>{for(const [k,v] of Object.entries(defaultTheme))controls[k].value=v;previewNow()};
  let requestId=null,last=null;
  form.onsubmit=async e=>{
   e.preventDefault();if(!confirm('Terapkan Tema '+labels[scope]+'? Tema lain tetap.'))return;
   const tema=values(),key=JSON.stringify(tema);if(key!==last){requestId=crypto.randomUUID();last=key}
   save.disabled=true;reset.disabled=true;scopeSelect.disabled=true;load.disabled=true;msg.textContent='Menyimpan…';
   try{const r=await api('admin_tema_simpan',{scope,tema,versi,permintaan:requestId,konfirmasi:true});versi=r.versi;msg.textContent='Tema '+labels[scope]+' diterbitkan. Muat ulang setelah cache diperbarui.';requestId=null;last=null}
   catch(err){msg.textContent=err.message}
   finally{save.disabled=false;reset.disabled=false;scopeSelect.disabled=false;load.disabled=false}
  };
 }
 const muat=async()=>{const id=++seq,scope=scopeSelect.value;load.disabled=true;root.hidden=true;root.replaceChildren();msg.textContent='Memuat…';try{const data=await api('admin_tema_baca',{scope});if(id===seq){if(data.scope!==scope)throw Error('Cakupan tidak sesuai.');render(data);msg.textContent='Tema '+labels[scope]+' · Versi '+data.versi;}}catch(err){if(id===seq)msg.textContent=err.message}finally{if(id===seq)load.disabled=false}};
 load.onclick=muat;scopeSelect.onchange=muat;
})();
