// Kerangka bersama Belutmetik dan Kelola Surat: login penuh, header, dan sidebar
(() => {
  const dash = document.getElementById('dash');
  const situs = 'https://sdn05tekarang.sch.id/';
  const buat = (tag, kelas, html = '') => Object.assign(document.createElement(tag), { className: kelas, innerHTML: html });
  document.head.appendChild(buat('link', '')).setAttribute('href', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  document.head.lastChild.rel = 'stylesheet';
  document.head.appendChild(buat('style', '', `
  .pn-pita{background:var(--tema,var(--warna-gelap,#991b1b));color:#fff;border-bottom:3px solid var(--panel-aksen-terang,#fbbf24);font-size:12px;padding:7px 20px}
  .pn-atas{display:flex;align-items:center;gap:12px;background:#fff;border-bottom:1px solid #e2e8f0;padding:10px 20px;text-align:left}
  .pn-atas img{width:44px;height:44px;object-fit:contain}.pn-judul{flex:1;min-width:0;line-height:1.3}
  .pn-judul b{display:block;font-size:17px;color:#0f172a}.pn-judul small{color:#64748b}
  .pn-atas a,.pn-atas .keluar-tab{font-size:13px;font-weight:700;padding:8px 14px;border-radius:10px;border:1px solid #e2e8f0;color:#334155;text-decoration:none;margin:0}
  .pn-ikon{display:block;border:0;background:#f1f5f9;border-radius:8px;padding:8px 12px;font-size:18px;cursor:pointer}
  .pn-badan{display:flex;align-items:flex-start;width:100%;flex:1}
  .pn-sisi{width:230px;flex:none;align-self:stretch;background:#fff;border-right:1px solid #e2e8f0;padding:14px 10px}
  .pn-menu{display:flex!important;flex-direction:column;gap:4px;margin:0!important;padding:0!important;border:0!important;position:sticky;top:84px}
  .pn-menu button{width:100%;text-align:left!important;margin:0!important;white-space:normal!important;border-radius:10px!important}
  .pn-menu button svg{display:block;width:19px!important;height:19px!important;max-width:19px;max-height:19px;flex:0 0 19px}
  .pn-menu .aktif,.pn-menu .bg-tema{background:var(--tema,var(--warna-gelap,#991b1b))!important;color:#fff!important}
  .pn-isi{flex:1;min-width:0;padding:20px;text-align:left}
  @media(max-width:900px){.pn-sisi{display:none}.pn-badan.buka{flex-direction:column}.pn-badan.buka .pn-sisi{display:block;width:100%;box-sizing:border-box}.pn-atas small{display:none}}
  .pn-masuk{position:fixed!important;inset:0;z-index:50;display:grid!important;grid-template-columns:1.1fr 1fr;max-width:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important;overflow:auto}
  .pn-masuk[hidden],.pn-masuk.hidden{display:none!important}
  .pn-masuk{align-items:stretch!important;justify-content:stretch!important;align-content:stretch}
  .pn-pita,.pn-atas,.pn-sisi,.pn-masuk{font-family:var(--font-tema,Inter,system-ui,sans-serif)!important}
  .pn-pita{display:flex;justify-content:space-between;gap:12px;font-weight:600}.pn-pita span+span{color:var(--panel-aksen-teks,#fcd34d)}
  .pn-atas{position:sticky;top:0;z-index:30}
  .pn-atas .pn-tombol{font:700 13px var(--font-tema,Inter,system-ui,sans-serif)!important;padding:8px 14px!important;border-radius:10px!important;border:1px solid #e2e8f0!important;background:#fff!important;color:#334155!important;margin:0!important;min-height:0!important;width:auto;cursor:pointer;text-decoration:none}
  .pn-atas .pn-keluar{background:var(--warna-lembut,#fef2f2)!important;border-color:var(--warna-garis,#fecaca)!important;color:var(--warna-gelap,#991b1b)!important}
  .pn-atas .pn-tombol.hidden{display:none}
  .pn-badan.tutup .pn-sisi{display:none}
  .pn-merek{background:linear-gradient(140deg,var(--warna-utama,#b91c1c),var(--warna-pekat,#450a0a));color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:32px;border-right:6px solid var(--panel-aksen-terang,#fbbf24)}
  .pn-merek img{width:120px;height:120px;object-fit:contain;background:#fff;border-radius:28px;padding:10px}
  .pn-merek h2{font-size:28px;font-weight:800;margin:20px 0 6px;color:#fff}.pn-merek p{color:var(--warna-garis,#fecaca);margin:0;max-width:340px}
  .pn-form{align-self:center;justify-self:center;width:min(360px,88%);padding:24px 0;box-shadow:none!important;border:0!important}
  .pn-form .kop-sekolah,.pn-form>.mx-auto{display:none!important}
  @media(max-width:760px){.pn-masuk{grid-template-columns:1fr;align-content:start}.pn-merek{padding:24px;border-right:0;border-bottom:6px solid var(--panel-aksen-terang,#fbbf24)}.pn-merek img{width:72px;height:72px}.pn-merek h2{font-size:20px}}
  body.pn-admin{display:block!important;margin:0!important;padding:0!important}
  body.pn-admin #dash{max-width:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}
  body.pn-admin #dash:not([hidden]){display:flex;flex-direction:column;min-height:100vh}
  .pn-form{text-align:left}
  .pn-form h1,.pn-form .pn-label,.pn-form h1+p{text-align:center!important}
  .pn-form .pn-label,.pn-form>div:first-child>div:first-child{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#b45309}
  .pn-form h1{font:800 20px/1.35 var(--font-tema,Inter,system-ui,sans-serif)!important;color:#0f172a;margin:4px 0!important;padding:0!important;border:0!important;text-transform:none!important}
  .pn-form h1::after{display:none!important}
  .pn-form h1+p{font-size:13px;color:#64748b;margin:0 0 18px}
  .pn-form label{display:block;font:700 12px/1.45 var(--font-tema,Inter,system-ui,sans-serif)!important;color:#334155;text-align:left;margin:0 0 8px!important}
  .pn-form input[type=password]{box-sizing:border-box;width:100%!important;text-align:center;font-size:18px!important;letter-spacing:.2em;padding:12px!important;border:1px solid #cbd5e1!important;border-radius:12px!important;background:#fff!important}
  .pn-form button{display:block;box-sizing:border-box;width:100%!important;margin:16px 0 0!important;padding:13px!important;border:0;border-radius:12px!important;background:var(--tema,var(--warna-gelap,#991b1b))!important;color:#fff!important;font:700 14px var(--font-tema,Inter,system-ui,sans-serif)!important;cursor:pointer}
  .pn-bulan{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;cursor:pointer;margin:0;color:var(--warna-gelap,#991b1b)}
  .pn-bulan:hover:not(:disabled){background:var(--warna-lembut,#fef2f2);border-color:var(--warna-garis,#fecaca)}
  @media screen{
    body.pn-admin{--pn-input:44px;--pn-action:36px;--pn-radius:10px;--pn-gap:16px}
    body.pn-admin .pn-sisi{width:var(--panel-lebar-sidebar,238px);box-sizing:border-box;background:var(--panel-sidebar,var(--warna-gelap,#991b1b));border-right:3px solid var(--panel-aksen,#d4a72c);padding:14px 10px;color:#fff}
    body.pn-admin .pn-menu{position:sticky;top:78px;max-height:calc(100dvh - 92px);overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--panel-scrollbar,var(--warna-garis,#fecaca)) transparent;gap:3px}
    body.pn-admin .pn-menu .pn-kategori{font-size:.72rem;font-weight:700;color:var(--panel-aksen-teks,#f6dca3);letter-spacing:.035em;padding:16px 12px 5px;line-height:1.3}
    body.pn-admin .pn-menu .pn-kategori:first-child{padding-top:4px}
    body.pn-admin .pn-menu button{display:flex;align-items:center;gap:11px;min-height:44px;padding:10px 12px!important;border:0!important;background:transparent;color:#fff;font-size:.85rem!important;font-weight:600!important;line-height:1.35}
    body.pn-admin .pn-menu button:hover{background:#ffffff15;color:#fff}
    body.pn-admin .pn-menu button:is(.aktif,.bg-tema,.on){background:#ffffff22!important;color:#fff!important;box-shadow:inset 3px 0 var(--panel-aksen-aktif,#f0c766)}
    body.pn-admin .pn-menu button svg{width:19px;height:19px;flex:none}
    body.pn-admin .pn-isi{background:var(--panel-latar,#f8fafc);box-sizing:border-box;min-height:calc(100vh - 104px)}
    body.pn-admin .pn-isi :is(button,a):focus-visible{outline:2px solid var(--panel-aksen,#d4a72c);outline-offset:2px}
    body.pn-admin .pn-isi button:disabled{opacity:.55;cursor:not-allowed}
    @media(max-width:900px){body.pn-admin .pn-badan.buka .pn-sisi{width:100%}body.pn-admin .pn-badan.buka .pn-menu{position:static;max-height:none}body.pn-admin .pn-isi{width:100%;padding:16px}.pn-badan.tutup.buka .pn-sisi{display:block}}
    @media(max-width:640px){.pn-atas{gap:8px;padding:8px 10px;flex-wrap:wrap}.pn-atas img{width:36px;height:36px}.pn-judul b{font-size:14px;overflow-wrap:anywhere}.pn-atas .pn-tombol{font-size:12px!important;padding:8px 10px!important}.pn-atas .pn-ikon{padding:7px 10px}.pn-atas .pn-judul{flex:1 1 150px}.pn-atas .pn-tombol{min-height:36px!important}}
  }
  @media print{.pn-pita,.pn-atas,.pn-sisi{display:none!important}}
  `));
  const logo = `<img src="${situs}logo.webp" alt="Logo SDN 05 Tekarang">`;
  const merek = (nama, ket) => buat('div', 'pn-merek', `${logo}<h2>${nama}</h2><p>${ket}</p>`);
  const ikonMenu={
    ringkas:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    kode:'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5',
    kw:'M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8',
    input:'M12 5v14M5 12h14',barang:'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',
    ruang:'M3 10l9-7 9 7v11H3zM9 21v-7h6v7',dokumen:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6',
    atur:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3 3-2 3 2 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 2-3-2-3 3-3 3-1z',
    manual:'M4 4h16v16H4zM8 8h8M8 12h8M8 16h4',buat:'M6 3h8l4 4v14H6zM14 3v5h4M9 15l6-6',masuk:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
    keluar:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',arsip:'M3 4h18v5H3zM5 9v12h14V9M10 13h4',master:'M4 4h16v6H4zM4 14h16v6H4z'
  };
  // Satu katalog SVG garis untuk semua sidebar. Kunci mengikuti fungsi, bukan label.
  Object.assign(ikonMenu,{
    pantau:'M3 3h18v14H3zM8 21h8m-4-4v4M6 12h3l2-5 3 7 2-3h2',
    notifikasi:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    evaluasi:'M9 4h6l1 2h4v15H4V6h4zM8 12l2 2 5-5M8 17h8',
    log:'M6 3h12v18H6zM9 7h6M9 11h6M9 15h6M9 19h4',
    keamanan:'M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6zM8 12l3 3 5-6',
    cadangan:'M4 7a8 4 0 1 0 16 0 8 4 0 1 0-16 0M4 7v10a8 4 0 0 0 10 3.9M4 12a8 4 0 0 0 10 3.9M17 13v8m-3-3 3 3 3-3',
    kesehatan:'M3 12h4l3-7 4 14 3-7h4',
    personel:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-4m-2-12a4 4 0 0 1 0 8',
    akun:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8l3 2v4l-3 2-3-2v-4z',
    aplikasi:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    impor:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
    berita:'M4 4h16v16H4zM8 8h8M8 12h8m-8 4h5',
    pengumuman:'M3 9h5l12-5v16L8 15H3zM8 15l2 6',
    kalender:'M3 6h18v15H3zM7 3v6m10-6v6M3 11h18',
    media:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01',
    tamu:'M4 3h16v18H4zM8 3v18M12 7h5m-5 4h5m-5 4h3',
    pengaduan:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5',
    laporan:'M4 20V4m0 16h16M8 16v-5m5 5V7m5 9v-8',
    keuangan:'M3 5h16v14H3zM19 9h3v6h-6V9zM18 12h.01',
    rapor:'M4 3h16v18H4zM8 8h8m-8 4h8m-8 5 2 2 5-5',
    visi_misi:'M12 3v3m9 6h-3M12 21v-3M3 12h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10v4m-2-2h4'
  });
  const aliasIkon=Object.freeze({ringkasan:'ringkas',dokumentasi:'media',slider:'media',buku_tamu:'tamu',btk:'tamu',btkp:'tamu',survei:'laporan',skm:'laporan',penerimaan:'keuangan','tab-layanan':'laporan','tab-berita':'berita','tab-umum':'pengumuman','tab-slider':'media','tab-kalender':'kalender','tab-profil':'dokumen','tab-dapodik':'impor','tab-personel':'personel','tab-link':'aplikasi','tab-akun':'akun','tab-sandi':'atur'});
  function pasangIkonMenu(button,key){
    const id=Object.hasOwn(aliasIkon,key)?aliasIkon[key]:key;
    if(!Object.hasOwn(ikonMenu,id)){console.warn('Ikon sidebar belum terdaftar:',key);return false;}
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [name,value] of Object.entries({'aria-hidden':'true',focusable:'false',width:'19',height:'19',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(name,value);
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',ikonMenu[id]);svg.append(path);
    for(const old of button.querySelectorAll(':scope > svg'))old.remove();
    button.prepend(svg);button.dataset.ikon=id;return true;
  }
  window.pnIkonMenu=pasangIkonMenu;
  function tataMenu(menu,grup,key){
    for(const [judul,ids] of grup){
      const tombol=ids.map(id=>Array.from(menu.querySelectorAll('button')).find(b=>key(b)===id)).filter(Boolean);
      if(!tombol.length)continue;
      menu.append(buat('div','pn-kategori',judul),...tombol);
      for(const b of tombol)pasangIkonMenu(b,key(b));
    }
  }
  const sisi = menu => {
    const badan = buat('div', 'pn-badan'), aside = buat('aside', 'pn-sisi');
    menu.className = 'pn-menu';
    aside.append(menu);
    badan.append(aside);
    menu.addEventListener('click', e => {if(e.target.closest('button'))badan.classList.remove('buka');});
    const ikon = buat('button', 'pn-ikon', '☰');
    ikon.type = 'button';
    ikon.setAttribute('aria-label', 'Buka atau tutup menu');
    ikon.onclick = () => {
      if (matchMedia('(max-width:900px)').matches) {badan.classList.remove('tutup');return void badan.classList.toggle('buka');}
      const tutup = badan.classList.toggle('tutup');
      try { localStorage.setItem('pn_sisi', tutup ? 'tutup' : ''); } catch (e) {}
    };
    try { if (localStorage.getItem('pn_sisi')) badan.classList.add('tutup'); } catch (e) {}
    return { badan, ikon };
  };

  // header yang sama untuk kedua aplikasi; membuka portal sekaligus mengunci
  const kepala = (ikon, judul, ket, tombol) => {
    const atas = buat('div', 'pn-atas', `${logo}<div class="pn-judul"><b>${judul}</b><small>${ket}</small></div>`);
    const portal = buat('a', 'pn-tombol', 'Portal sekolah');
    portal.href = situs;
    portal.onclick = () => {
      try { ['sdn05_admin_pw', 'esurat_pin_sdn05tekarang', 'pin'].forEach(k => sessionStorage.removeItem(k)); } catch (e) {}
    };
    atas.prepend(ikon);
    atas.append(portal, ...tombol);
    return atas;
  };
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});

  const tugas=document.body.dataset.tugas;
  const namaTugas={humas:'Kelola Humas',layanan:'Pelayanan Publik',bos:'Kelola BOS',mutu:'Kelola Mutu'}[tugas];
  const aset = document.getElementById('kunci');
  if (aset) {
    const form = aset.firstElementChild;
    form.className = 'pn-form';
    aset.classList.add('pn-masuk');
    aset.prepend(merek(namaTugas||'Kelola BMD', namaTugas?'SDN 05 Tekarang':'SDN 05 Tekarang · Barang Milik Daerah, KIB, dan KIR'));
    document.body.classList.add('pn-admin');
    document.head.appendChild(buat('style', '', '#kunci[hidden]{display:none!important}body.pn-admin main{max-width:none;margin:0}.pn-menu button.on{background:var(--tema,#991b1b)!important;color:#fff!important}.pn-atas #sync{margin:0;font-size:11px;color:#64748b}'));
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    keluar.textContent = 'Keluar';
    const nav = document.querySelector('nav'), main = document.querySelector('main');
    tataMenu(nav,[['Data Aset',['ringkas','kode','barang']],['Pengelolaan',['kw','input','ruang']],['Dokumen & Sistem',['dokumen','atur']]],b=>b.dataset.p);
    const { badan, ikon } = sisi(nav);
    main.classList.add('pn-isi');
    badan.append(main);
    const atas = kepala(ikon, namaTugas||'Kelola BMD', namaTugas?'SDN 05 Tekarang':'SDN 05 Tekarang · Barang Milik Daerah', [keluar]);
    atas.querySelector('.pn-judul').append(document.getElementById('sync'));
    document.querySelector('.pita')?.remove();
    document.querySelector('header').replaceWith(buat('div', 'pn-pita', '<span>'+(namaTugas||'Sistem Pengelolaan Barang Milik Daerah')+' · SDN 05 Tekarang</span>'), atas, badan);
  } else if (dash) {
    const login = document.getElementById('login');
    const form = buat('div', 'pn-form');
    form.append(...login.childNodes);
    login.classList.add('pn-masuk');
    login.append(merek('Panel Pengelola', 'SDN 05 Tekarang · Berita, pengumuman, kalender, dan layanan'), form);
    document.body.classList.add('pn-admin');
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    const menuAdmin=dash.querySelector('.tab-menu-admin');
    for(const b of menuAdmin.querySelectorAll('button[data-tab]'))pasangIkonMenu(b,b.dataset.tab);
    const { badan, ikon } = sisi(menuAdmin);
    const isi = buat('div', 'pn-isi');
    isi.append(...dash.querySelectorAll(':scope > .panel-tab'));
    badan.append(isi);
    dash.querySelectorAll(':scope > h1, :scope > p, :scope > .kop-sekolah').forEach(x => x.remove());
    dash.prepend(buat('div', 'pn-pita', '<span>Sistem Pengelolaan Website Sekolah · SDN 05 Tekarang</span>'),
      kepala(ikon, 'Panel Pengelola SDN 05 Tekarang', 'Berita, Pengumuman, Kalender &amp; Layanan', [keluar]), badan);
  } else {
    document.body.classList.add('pn-admin');
    const kunci = document.getElementById('layar-kunci-pin');
    const form = kunci.querySelector('form');
    form.classList.add('pn-form');
    kunci.classList.add('pn-masuk');
    kunci.prepend(merek('Kelola Surat', 'SDN 05 Tekarang · Tata naskah dinas, agenda surat, dan arsip digital'));
    const header = document.querySelector('header'), main = document.querySelector('main');
    const menu = document.getElementById('tab-btn-buat').parentElement, lama = menu.parentElement;
    tataMenu(menu,[['Persuratan',['buat','masuk','keluar','arsip','manual']],['Data & Sistem',['master','atur']]],b=>b.id.replace('tab-btn-',''));
    const { badan, ikon } = sisi(menu);
    lama.remove();
    const segar = header.querySelector('[onclick="muatDataAwal()"]');
    const kunciBtn = document.getElementById('btn-kunci-aplikasi');
    segar.className = 'pn-tombol';
    kunciBtn.className = 'pn-tombol pn-keluar' + (kunciBtn.classList.contains('hidden') ? ' hidden' : '');
    kunciBtn.textContent = 'Keluar';
    const pita = header.previousElementSibling;
    header.replaceWith(kepala(ikon, 'Kelola Surat SDN 05 Tekarang', 'Tata Naskah Dinas, Agenda Surat &amp; Arsip Digital', [segar, kunciBtn]));
    pita.replaceWith(buat('div', 'pn-pita', '<span>Sistem Administrasi Persuratan &amp; Arsip Digital · SDN 05 Tekarang</span><span>Permendagri 83/2022 (400.3.5)</span>'));
    main.before(badan);
    main.classList.add('pn-isi');
    badan.append(main);
  }

  // kedua login dibuat sama persis: teks, ukuran, dan posisi
  const f = document.querySelector('.pn-form');
  const judul = f.querySelector('h1'), label = f.querySelector('label');
  judul.previousElementSibling?.classList.add('pn-label');
  judul.nextElementSibling.classList.add('pn-ket');
  if(dash)f.querySelector('label[for=pw]').textContent='Kata Sandi Super Admin';else{const pass=f.querySelector('label[for="'+(aset?'kpin':'input-pin-sekolah')+'"]');if(pass)pass.textContent='Kata sandi';}
  const bmd = !!aset;
  let nota = dash || bmd ? null : f.lastElementChild;
  if (dash || bmd) f.append(nota = buat('div', ''));
  nota.classList.add('pn-nota');
  nota.textContent = namaTugas ? 'Khusus pegawai berizin.' : bmd ? 'Halaman ini khusus untuk pengelola barang.' : dash ? 'Khusus Super Admin.' : 'Surat ber-QR tetap bisa dicek publik tanpa kunci.';
  f.querySelector('.pn-ket').textContent = namaTugas ? 'Masuk dengan akun pegawai.' : bmd ? 'Masuk dengan akun pegawai untuk mengelola barang.' : dash ? 'Super Admin — masukkan kata sandi untuk mengelola ekosistem sekolah.' : 'Masuk dengan akun pegawai untuk mengelola surat.';
  document.head.appendChild(buat('style', '', `
  body:has(.pn-masuk:not([hidden]):not(.hidden)){overflow:hidden}
  .pn-masuk .pn-form{width:min(360px,88%)!important;max-width:none!important;padding:24px 0!important;margin:0!important;background:none!important}
  .pn-masuk .pn-form>*{margin:0!important;text-align:center}
  .pn-masuk .pn-form .pn-label{font:800 11px/1.5 var(--font-tema,Inter,system-ui,sans-serif)!important;letter-spacing:.08em;text-transform:uppercase;color:#b45309!important;text-align:center!important}
  .pn-masuk .pn-form h1{font:800 20px/1.35 var(--font-tema,Inter,system-ui,sans-serif)!important;margin:4px 0!important}
  .pn-masuk .pn-form .pn-ket{font:400 13px/1.5 var(--font-tema,Inter,system-ui,sans-serif)!important;color:#64748b!important;margin:0 0 18px!important}
  .pn-masuk .pn-form label{font:700 12px/1.5 var(--font-tema,Inter,system-ui,sans-serif)!important;text-align:left!important}
  .pn-masuk .pn-form input[type=password]{height:48px;font:700 18px var(--font-tema,Inter,system-ui,sans-serif)!important;margin:0!important;box-shadow:none}
  .pn-masuk .pn-form input[type=password]:focus{outline:none;border-color:var(--tema,#991b1b)!important}
  .pn-masuk .pn-form button{height:46px;padding:0!important;margin:16px 0 0!important;box-shadow:none!important;transform:none!important}
  .pn-masuk .pn-form .pn-nota{font:400 11px/1.6 var(--font-tema,Inter,system-ui,sans-serif)!important;color:#94a3b8;margin:16px 0 0!important}
  .pn-masuk .pn-form p:empty{display:none}
  `));
  if (!dash && !bmd) f.querySelector('.pn-label').parentElement.style.cssText = 'margin:0!important';

  const lupa=buat('p','pn-lupa','Lupa kata sandi? Hubungi admin sekolah.');
  if(!dash)nota.before(lupa);
  const scope=tugas|| (dash?'admin':aset?'bmd':'surat'),sessionKey=tugas?tugas+'_session':dash?'sdn05_admin_session':aset?'bmd_session':'esurat_session_sdn05tekarang';
  const apiProfil=async(action,d={})=>{const r=await fetch('https://sdn05-api.arisandi91.workers.dev/',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),body:JSON.stringify({action,scope,pin:sessionStorage.getItem(sessionKey),...d})});if(!r.ok)throw Error('Layanan tidak tersedia (HTTP '+r.status+').');const j=await r.json();if(!j.ok)throw Error(j.error||'Permintaan gagal.');return j;};
  document.head.appendChild(buat('style','',`
    .pn-lupa{font:500 13px/1.5 var(--font-tema,Inter,system-ui,sans-serif);color:#64748b;margin:16px 0 0!important;text-align:center}
    .pn-pindah{position:relative;flex:none}.pn-pindah[hidden]{display:none!important}.pn-pindah summary{display:flex;align-items:center;gap:6px;cursor:pointer;list-style:none;min-height:42px;padding:8px 12px;border:1px solid #e2e8f0;border-radius:10px;background:white;color:var(--warna-gelap,#991b1b);font:700 13px var(--font-tema,Inter,system-ui,sans-serif)}.pn-pindah summary::-webkit-details-marker{display:none}.pn-pindah summary svg{width:18px;height:18px}.pn-pindah-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:40;min-width:170px;padding:6px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;box-shadow:0 6px 20px #0f172a22}.pn-atas .pn-pindah-menu a{display:block;border:0;padding:10px;border-radius:6px;color:#334155}.pn-atas .pn-pindah-menu a:hover{background:var(--warna-lembut,#fef2f2);color:var(--warna-gelap,#991b1b)}.pn-profil .pn-username-form[hidden]{display:none!important}.pn-profil .pn-username-form{padding-bottom:16px;border-bottom:1px solid #e2e8f0}.pn-profil-btn{display:inline-grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border:1px solid #e2e8f0;border-radius:50%;background:var(--warna-lembut,#fef2f2);color:var(--warna-gelap,#991b1b);cursor:pointer;overflow:hidden}
    .pn-akun{position:relative;flex:none}.pn-akun-menu[hidden]{display:none!important}.pn-akun-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:100;min-width:170px;padding:6px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;box-shadow:0 6px 20px #0f172a22}.pn-atas .pn-akun-menu button{display:flex!important;align-items:center;gap:10px;width:100%!important;min-height:44px;padding:10px!important;margin:0!important;border:0!important;border-radius:6px!important;background:#fff!important;color:#334155!important;font:600 14px var(--font-tema,Inter,system-ui,sans-serif);text-align:left;cursor:pointer;box-shadow:none!important}.pn-atas .pn-akun-menu button:hover,.pn-atas .pn-akun-menu button:focus-visible{background:var(--warna-lembut,#fef2f2)!important;color:var(--warna-gelap,#991b1b)!important}.pn-atas .pn-akun-menu .pn-keluar{color:var(--warna-gelap,#991b1b)!important}.pn-atas .pn-akun-menu button.hidden{display:none!important}.pn-akun-menu svg{width:20px;height:20px;flex:none}.pn-profil .pn-tutup-profil{min-height:44px;padding:8px 14px;border:1px solid #cbd5e1;border-radius:10px;background:white;color:#334155;font:600 14px var(--font-tema,Inter,system-ui,sans-serif);cursor:pointer}
    .pn-profil-btn img,.pn-avatar img{width:100%;height:100%;object-fit:cover}
    .pn-profil-btn svg,.pn-avatar svg{width:22px;height:22px}
    .pn-profil{box-sizing:border-box;width:min(780px,calc(100vw - 28px));max-height:90dvh;overflow:auto;margin:auto;border:1px solid #e2e8f0;border-radius:18px;padding:24px;background:#fff;color:#1e293b;box-shadow:0 20px 60px #0f172a33}
    .pn-profil::backdrop{background:#0f172a80}
    .pn-profil h2{font-size:18px;font-weight:800;margin:0}
    .pn-profil h3{font-size:15px;font-weight:800;margin:22px 0 12px}
    .pn-profil .pn-profil-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .pn-profil .pn-profil-info{display:flex;gap:14px;align-items:center;margin:20px 0;padding:16px;background:#f8fafc;border-radius:12px}
    .pn-avatar{width:64px;height:64px;flex:0 0 64px;border-radius:50%;overflow:hidden;background:var(--warna-lembut,#fef2f2);color:var(--warna-gelap,#991b1b);display:grid;place-items:center}
    .pn-profil .pn-profil-info b{display:block;font-size:16px}
    .pn-profil .pn-profil-info p,.pn-profil .pn-profil-note{font-size:13px;color:#64748b;margin:4px 0;overflow-wrap:anywhere}
    .pn-profil .pn-sandi-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ui-field-gap,16px)}
    .pn-profil label{display:block;font-size:13px;font-weight:700;margin:0}
    .pn-profil input{display:block;width:100%;box-sizing:border-box;border:1px solid #cbd5e1;background:#fff;border-radius:10px;height:44px;padding:10px;margin:8px 0 0;font:inherit}
    .pn-profil .pn-save{margin-top:16px;min-height:44px;padding:10px 16px;background:var(--warna-utama,#b91c1c);color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer}
    .pn-profil .pn-msg{font-size:13px;color:#991b1b;margin:10px 0 0}
    .pn-profil .pn-profil-footer{display:flex;justify-content:flex-end;align-items:center;gap:12px;border-top:1px solid #e2e8f0;padding-top:16px;margin-top:22px}
    .pn-profil .pn-profil-footer .pn-keluar{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 16px;border:1px solid #fecaca;border-radius:10px;background:#fef2f2;color:#991b1b;font:700 13px/1.4 var(--font-tema,Inter,system-ui,sans-serif);cursor:pointer;margin:0;width:auto}
    .pn-profil .pn-profil-footer .pn-keluar.hidden{display:none}
    .pn-profil .pn-profil-footer .pn-keluar svg{width:18px;height:18px;flex:none}
    .pn-masuk .pn-form #login-nip{height:48px;width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-size:14px;text-align:left;margin:0 0 16px!important;background:#fff}
    @media(max-width:640px){.pn-profil{padding:18px}.pn-profil .pn-sandi-grid{grid-template-columns:1fr}}
  `));
  const svgUser='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
  const profileButton=buat('button','pn-profil-btn',svgUser);profileButton.type='button';profileButton.setAttribute('aria-label','Menu akun');profileButton.title='Menu akun';profileButton.setAttribute('aria-expanded','false');profileButton.setAttribute('aria-controls','pn-akun-menu');
  const akun=buat('div','pn-akun'),akunMenu=buat('div','pn-akun-menu'),profilItem=buat('button','pn-buka-profil',svgUser+'<span>Profil</span>');akunMenu.id='pn-akun-menu';akunMenu.hidden=true;profilItem.type='button';akunMenu.append(profilItem);akun.append(profileButton,akunMenu);
  const tutupMenuAkun=(focus=false)=>{akunMenu.hidden=true;profileButton.setAttribute('aria-expanded','false');if(focus)profileButton.focus();};
  const dialog=buat('dialog','pn-profil','<div class="pn-profil-head"><h2>Profil akun</h2><button type="button" class="pn-tombol pn-tutup-profil">Tutup</button></div><div class="pn-profil-info"><span class="pn-avatar">'+svgUser+'</span><div><b class="pn-nama">Memuat profil…</b><p class="pn-jabatan"></p><p class="pn-identitas"></p><p class="pn-peran"></p></div></div><form class="pn-username-form" hidden><h3>Nama pengguna</h3><label>Nama pengguna<input name="username" maxlength="30" minlength="3" autocapitalize="none" autocomplete="off" required></label><p class="pn-profil-note">3–30 karakter, diawali huruf. Nama pengguna dapat digunakan sebagai alternatif NIP atau NUPTK.</p><button type="submit" class="pn-save">Simpan nama pengguna</button><p class="pn-msg" role="status"></p></form><h3>Ganti kata sandi</h3><p class="pn-profil-note pn-min-sandi">Minimal 8 karakter. Setelah diubah, masuk kembali dengan kata sandi baru.</p><form class="pn-sandi-form"><div class="pn-sandi-grid"><label>Kata sandi saat ini<input name="password_lama" type="password" autocomplete="current-password" required></label><label>Kata sandi baru<input name="password_baru" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label><label>Konfirmasi kata sandi<input name="konfirmasi" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label></div><button type="submit" class="pn-save">Simpan kata sandi</button><p class="pn-msg" role="status"></p></form>');
  const logout=document.getElementById(scope==='surat'?'btn-kunci-aplikasi':'keluar');
  if(logout){
    logout.type='button';
    logout.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg><span>Keluar</span>';
    logout.addEventListener('click',()=>{tutupMenuAkun();if(dialog.open)dialog.close();},{capture:true});
    akunMenu.append(logout);
  }
  const pindah=buat('details','pn-pindah','<summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> Aplikasi</summary><div class="pn-pindah-menu"></div>');pindah.hidden=true;
  document.body.append(dialog);document.querySelector('.pn-atas')?.append(pindah,akun);
  document.addEventListener('click',e=>{if(!pindah.contains(e.target))pindah.open=false;if(!akun.contains(e.target))tutupMenuAkun();});
  akun.addEventListener('keydown',e=>{if(e.key==='Escape'&&!akunMenu.hidden){e.preventDefault();tutupMenuAkun(true);}});
  pindah.addEventListener('toggle',()=>{if(pindah.open)tutupMenuAkun();});
  pindah.addEventListener('keydown',e=>{if(e.key==='Escape'){pindah.open=false;pindah.querySelector('summary').focus();}});
  const usernameForm=dialog.querySelector('.pn-username-form'),sandiForm=dialog.querySelector('.pn-sandi-form');
  usernameForm.onsubmit=async e=>{e.preventDefault();const btn=usernameForm.querySelector('button'),msg=usernameForm.querySelector('.pn-msg');btn.disabled=true;try{await apiProfil('akun_username',{username:usernameForm.elements.username.value});await muatProfil();msg.textContent='Nama pengguna tersimpan.';}catch(x){msg.textContent=x.message;}finally{btn.disabled=false;}};
  const setFoto=(node,url)=>{node.innerHTML=svgUser;if(!url||!/^https:\/\//.test(url))return;const img=document.createElement('img');img.src=url;img.alt='';img.onerror=()=>{node.innerHTML=svgUser;};node.replaceChildren(img);};
  async function muatProfil(data){const j=data||await apiProfil('akun_profil'),x=j.profil;dialog.querySelector('.pn-nama').textContent=x.nama;dialog.querySelector('.pn-jabatan').textContent=x.jabatan;dialog.querySelector('.pn-identitas').textContent=[x.login,x.username?'@'+x.username:''].filter(Boolean).join(' · ');usernameForm.hidden=!x.pribadi;sandiForm.hidden=!!x.superAdmin&&scope!=='admin';
    if(!dash){const badge=document.getElementById('pn-peran-aktif')||buat('span','');badge.id='pn-peran-aktif';badge.textContent=x.superAdmin?'Super Admin':x.izin===2?'Pemantau':'Pengelola';document.querySelector('.pn-judul')?.append(badge);}const min=x.pribadi?6:8;sandiForm.elements.password_baru.minLength=min;sandiForm.elements.konfirmasi.minLength=min;dialog.querySelector('.pn-min-sandi').textContent='Minimal '+min+' karakter. Setelah diubah, masuk kembali dengan kata sandi baru.';usernameForm.elements.username.value=x.username||'';const apps=x.aplikasi||[],menu=pindah.querySelector('.pn-pindah-menu');menu.replaceChildren();for(const app of apps){if(app.kode===scope)continue;const link=buat('a','');link.textContent=app.nama;link.href=app.url;link.onclick=async ev=>{ev.preventDefault();if(pindah.dataset.busy)return;pindah.dataset.busy='1';try{if(window.siapGantiSandi)await window.siapGantiSandi();const r=await apiProfil('akun_pindah',{tujuan:app.kode});sessionStorage.removeItem(sessionKey);const u=new URL(r.verifikasi||app.url);u.hash=(r.verifikasi?'verifikasi=':'pindah=')+r.kode;location.replace(u.href);}catch(e){alert(e.message);delete pindah.dataset.busy;}};menu.append(link);}pindah.hidden=apps.length<2||!menu.children.length;dialog.querySelector('.pn-peran').textContent=x.peran.join(' · ');setFoto(dialog.querySelector('.pn-avatar'),x.foto);setFoto(profileButton,x.foto);}
  profileButton.onclick=()=>{if(!akunMenu.hidden){tutupMenuAkun();return;}pindah.open=false;akunMenu.hidden=false;profileButton.setAttribute('aria-expanded','true');};
  profilItem.onclick=()=>{tutupMenuAkun();dialog.showModal();const token=sessionStorage.getItem(sessionKey);if(token!==profilTerakhir||!profilTerakhir){muatProfil().catch(e=>{dialog.querySelector('.pn-nama').textContent=e.message;});}};
  dialog.querySelector('.pn-tutup-profil').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{profileButton.focus();sandiForm.reset();dialog.querySelectorAll('.pn-msg').forEach(x=>x.textContent='');});
  sandiForm.onsubmit=async e=>{e.preventDefault();const form=e.target,btn=form.querySelector('button'),msg=form.querySelector('.pn-msg'),d=Object.fromEntries(new FormData(form));if(d.password_baru!==d.konfirmasi||d.password_baru===d.password_lama||d.password_baru.trim()!==d.password_baru){msg.textContent='Konfirmasi harus sama dan kata sandi baru harus berbeda.';return;}btn.disabled=true;try{if(window.siapGantiSandi)await window.siapGantiSandi();await apiProfil('akun_sandi',d);form.reset();sessionStorage.setItem('pn_sandi_sukses','1');sessionStorage.removeItem(sessionKey);location.reload();}catch(x){msg.textContent=x.message;}finally{btn.disabled=false;}};
  const overlay=dash?document.getElementById('login'):aset?aset:document.getElementById('layar-kunci-pin');
  if(!dash&&sessionStorage.getItem('pn_kode_pindah')){
    const field=document.getElementById('login-nip'),kode=sessionStorage.getItem('pn_kode_pindah'),pass=document.getElementById(bmd?'kpin':'input-pin-sekolah'),submit=document.getElementById(bmd?'buka':'btn-buka-pin'),layar=f.closest('.pn-masuk'),fieldLabel=f.querySelector('label[for="login-nip"]'),passLabel=f.querySelector('label[for="'+pass.id+'"]'),ket=f.querySelector('.pn-ket'),tag=f.querySelector('.pn-label');
    const old={judul:judul.textContent,ket:ket.textContent,tag:tag.textContent,submit:submit.textContent,pass:passLabel.textContent};
    const ident=buat('div','pn-konfirmasi-ident','<span class="pn-konfirmasi-avatar">'+svgUser+'</span><b>Memeriksa akun…</b><span class="pn-konfirmasi-user"></span>');
    const other=buat('a','pn-konfirmasi-lain','Gunakan akun lain');other.href='#';
    const error=buat('p','pn-konfirmasi-error','');error.setAttribute('role','status');
    layar.classList.add('pn-konfirmasi');field.hidden=true;fieldLabel.hidden=true;field.readOnly=true;passLabel.before(ident);submit.after(other,error);tag.textContent='PINDAH APLIKASI';judul.textContent=namaTugas||(bmd?'Kelola BMD':'Kelola Surat');ket.textContent='SDN 05 Tekarang';passLabel.textContent='Kata sandi';submit.textContent='Lanjutkan';submit.disabled=true;
    let selesai=false;
    const reset=()=>{if(selesai)return;selesai=true;sessionStorage.removeItem('pn_kode_pindah');layar.classList.remove('pn-konfirmasi');field.hidden=false;fieldLabel.hidden=false;field.readOnly=false;field.value='';pass.value='';ident.remove();other.remove();error.remove();tag.textContent=old.tag;judul.textContent=old.judul;ket.textContent=old.ket;submit.textContent=old.submit;passLabel.textContent=old.pass;submit.disabled=false;};
    other.onclick=ev=>{ev.preventDefault();reset();field.focus();};
    apiProfil('akun_pindah_info',{kode}).then(j=>{if(sessionStorage.getItem('pn_kode_pindah')!==kode)return;field.value=j.username;ident.querySelector('b').textContent=j.nama;ident.querySelector('.pn-konfirmasi-user').textContent=j.username;submit.disabled=false;pass.focus();}).catch(e=>{if(sessionStorage.getItem('pn_kode_pindah')!==kode)return;if(/^Kode pindah (berakhir|tidak valid)/i.test(e.message)){reset();const pesan=buat('p','pn-konfirmasi-error','Kode pindah berakhir. Silakan masuk kembali.');pesan.setAttribute('role','status');submit.after(pesan);field.focus();}else{ident.querySelector('b').textContent='Pemeriksaan akun gagal';error.textContent='Periksa koneksi, muat ulang halaman, atau pilih Gunakan akun lain.';}});
    window.addEventListener('pn-login-ok',reset,{once:true});
    window.addEventListener('pn-pindah-invalid',()=>{reset();field.focus();},{once:true});
  }
  let profilMemuat=false,profilTerakhir='';
  const cobaProfil=()=>{const token=sessionStorage.getItem(sessionKey);if(!token){pindah.hidden=true;profilTerakhir='';return;}if(profilMemuat||token===profilTerakhir)return;profilMemuat=true;muatProfil().then(()=>{profilTerakhir=token;}).catch(()=>{pindah.hidden=true;profilTerakhir='';}).finally(()=>{profilMemuat=false;});};
  window.addEventListener('pn-login-ok',cobaProfil);
  if(tugas)window.pnProfilTugas=async()=>{const token=sessionStorage.getItem(sessionKey);const j=await apiProfil('akun_profil');await muatProfil(j);profilTerakhir=token;return j.profil;};else cobaProfil();
  if(sessionStorage.getItem('pn_sandi_sukses')){
    sessionStorage.removeItem('pn_sandi_sukses');
    const notice=buat('p','pn-sandi-sukses','Kata sandi berhasil diperbarui. Silakan masuk kembali dengan kata sandi baru.');
    notice.setAttribute('role','status');
    notice.style.cssText='background:#ecfdf5;color:#166534;border:1px solid #bbf7d0;border-radius:10px;padding:12px!important;margin:12px 0!important;font-size:13px;line-height:1.5;';
    f.querySelector('.pn-ket')?.after(notice);
  }

  const daftarTabel=new Map();
  function buatPager(tabel){
    if(tabel.id==='kt'||tabel.closest('#kertas')||tabel.dataset.noPager!==undefined)return;
    const wrap=tabel.closest('.sc,.tb,.overflow-x-auto')||tabel, key=wrap===tabel?tabel:wrap;
    const lama=daftarTabel.get(key);
    if(lama){lama.tabel=tabel;lama.update();return;}
    const bar=buat('div','pn-pager','<label>Tampilkan <select aria-label="Jumlah baris per halaman"><option>5</option><option selected>10</option><option>50</option><option>100</option><option value="all">Semua</option></select></label><span class="pn-page-info" role="status"></span><div class="pn-page-nav"><button type="button" aria-label="Halaman sebelumnya">‹</button><span></span><button type="button" aria-label="Halaman berikutnya">›</button></div>');
    wrap.before(bar);const sel=bar.querySelector('select'),info=bar.querySelector('.pn-page-info'),[prev,next]=bar.querySelectorAll('button'),pos=bar.querySelector('.pn-page-nav span');
    let page=0,signature=[];
    const state={tabel,bar,update(){
      const all=Array.from(state.tabel.rows),header=all.find(r=>r.cells.length&&Array.from(r.cells).every(c=>c.tagName==='TH'));
      const cols=header?.cells.length||Math.max(0,...all.map(r=>r.cells.length));
      const no=header?Array.from(header.cells).findIndex(c=>/^no\.?$/i.test(c.textContent.trim())):-1;
      if(no>=0){header.cells[no].classList.add('pn-no');all.forEach(r=>{if(r.cells.length===cols)r.cells[no].classList.add('pn-no');});}
      const rows=all.filter(r=>r!==header&&r.parentElement.tagName!=='THEAD'&&r.parentElement.tagName!=='TFOOT'&&r.cells.length>1&&!r.hidden&&r.style.display!=='none'&&!r.classList.contains('hidden'));
      if(rows.length!==signature.length||rows.some((r,i)=>r!==signature[i])){if(rows.length!==signature.length)page=0;signature=rows;}
      const size=sel.value==='all'?Math.max(1,rows.length):Number(sel.value),pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(page,pages-1);
      const visible=new Set(rows.slice(page*size,(page+1)*size));const eligible=new Set(rows);
      for(const row of all)row.classList.toggle('pn-page-hidden',eligible.has(row)&&!visible.has(row));
      info.textContent=rows.length?(page*size+1)+'–'+Math.min((page+1)*size,rows.length)+' dari '+rows.length:'0 data';
      pos.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;bar.hidden=!header&&!rows.length;
    }};
    sel.onchange=()=>{page=0;state.update();};prev.onclick=()=>{page=Math.max(0,page-1);state.update();};next.onclick=()=>{page++;state.update();};
    daftarTabel.set(key,state);state.update();
  }
  const area=document.querySelector('.pn-isi');
  if(area){
    let dijadwal=false;
    const scan=()=>{dijadwal=false;pengawas.disconnect();try{for(const [key,state] of daftarTabel){if(!key.isConnected||!state.tabel.isConnected){state.bar.remove();daftarTabel.delete(key);}}
      area.querySelectorAll('table').forEach(buatPager);}finally{pengawas.observe(area,opsi);}};
    const jadwal=()=>{if(!dijadwal){dijadwal=true;requestAnimationFrame(scan);}};
    const opsi={subtree:true,childList:true,attributes:true,attributeFilter:['hidden','style']};
    const pengawas=new MutationObserver(records=>{if(records.some(m=>m.type==='attributes'?m.target.matches('tr'):m.target.closest?.('table')||[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches('table,tbody,tr')||n.querySelector('table')))))jadwal();});
    scan();
  }

  // tombol < > pada pilihan bulan di panel kalender
  const bulan = document.getElementById('saring-bulan');
  if (bulan) [['‹', -1, 'beforebegin', 'Bulan sebelumnya'], ['›', 1, 'afterend', 'Bulan berikutnya']].forEach(([tanda, arah, letak, nama]) => {
    const t = buat('button', 'pn-bulan', tanda);
    t.type = 'button';
    t.setAttribute('aria-label', nama);
    t.onclick = () => {
      const i = bulan.selectedIndex + arah;
      if (i >= 0 && i < bulan.options.length) { bulan.selectedIndex = i; bulan.dispatchEvent(new Event('change',{bubbles:true})); }
    };
    bulan.insertAdjacentElement(letak, t);
  });
})();
