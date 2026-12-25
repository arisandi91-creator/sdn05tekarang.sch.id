// Kerangka bersama belutmetik dan e-surat: login penuh, header, dan sidebar
(() => {
  const dash = document.getElementById('dash');
  const situs = 'https://sdn05tekarang.sch.id/';
  const buat = (tag, kelas, html = '') => Object.assign(document.createElement(tag), { className: kelas, innerHTML: html });
  document.head.appendChild(buat('link', '')).setAttribute('href', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  document.head.lastChild.rel = 'stylesheet';
  document.head.appendChild(buat('style', '', `
  .pn-pita{background:var(--tema,#991b1b);color:#fff;border-bottom:3px solid #fbbf24;font-size:12px;padding:7px 20px}
  .pn-atas{display:flex;align-items:center;gap:12px;background:#fff;border-bottom:1px solid #e2e8f0;padding:10px 20px;text-align:left}
  .pn-atas img{width:44px;height:44px;object-fit:contain}.pn-judul{flex:1;min-width:0;line-height:1.3}
  .pn-judul b{display:block;font-size:17px;color:#0f172a}.pn-judul small{color:#64748b}
  .pn-atas a,.pn-atas .keluar-tab{font-size:13px;font-weight:700;padding:8px 14px;border-radius:10px;border:1px solid #e2e8f0;color:#334155;text-decoration:none;margin:0}
  .pn-ikon{display:block;border:0;background:#f1f5f9;border-radius:8px;padding:8px 12px;font-size:18px;cursor:pointer}
  .pn-badan{display:flex;align-items:flex-start;width:100%;flex:1}
  .pn-sisi{width:230px;flex:none;align-self:stretch;background:#fff;border-right:1px solid #e2e8f0;padding:14px 10px}
  .pn-menu{display:flex!important;flex-direction:column;gap:4px;margin:0!important;padding:0!important;border:0!important;position:sticky;top:84px}
  .pn-menu button{width:100%;text-align:left!important;margin:0!important;white-space:normal!important;border-radius:10px!important}
  .pn-menu .aktif,.pn-menu .bg-tema{background:var(--tema,#991b1b)!important;color:#fff!important}
  .pn-isi{flex:1;min-width:0;padding:20px;text-align:left}
  @media(max-width:900px){.pn-sisi{display:none}.pn-badan.buka{flex-direction:column}.pn-badan.buka .pn-sisi{display:block;width:100%;box-sizing:border-box}.pn-atas small{display:none}}
  .pn-masuk{position:fixed!important;inset:0;z-index:50;display:grid!important;grid-template-columns:1.1fr 1fr;max-width:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important;overflow:auto}
  .pn-masuk[hidden],.pn-masuk.hidden{display:none!important}
  .pn-masuk{align-items:stretch!important;justify-content:stretch!important;align-content:stretch}
  .pn-pita,.pn-atas,.pn-sisi,.pn-masuk{font-family:Inter,system-ui,sans-serif!important}
  .pn-pita{display:flex;justify-content:space-between;gap:12px;font-weight:600}.pn-pita span+span{color:#fcd34d}
  .pn-atas{position:sticky;top:0;z-index:30}
  .pn-atas .pn-tombol{font:700 13px Inter,system-ui,sans-serif!important;padding:8px 14px!important;border-radius:10px!important;border:1px solid #e2e8f0!important;background:#fff!important;color:#334155!important;margin:0!important;min-height:0!important;width:auto;cursor:pointer;text-decoration:none}
  .pn-atas .pn-keluar{background:#fef2f2!important;border-color:#fecaca!important;color:#991b1b!important}
  .pn-atas .pn-tombol.hidden{display:none}
  .pn-badan.tutup .pn-sisi{display:none}
  .pn-merek{background:linear-gradient(140deg,#b91c1c,#450a0a);color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:32px;border-right:6px solid #fbbf24}
  .pn-merek img{width:120px;height:120px;object-fit:contain;background:#fff;border-radius:28px;padding:10px}
  .pn-merek h2{font-size:28px;font-weight:800;margin:20px 0 6px;color:#fff}.pn-merek p{color:#fecaca;margin:0;max-width:340px}
  .pn-form{align-self:center;justify-self:center;width:min(360px,88%);padding:24px 0;box-shadow:none!important;border:0!important}
  .pn-form .kop-sekolah,.pn-form>.mx-auto{display:none!important}
  @media(max-width:760px){.pn-masuk{grid-template-columns:1fr;align-content:start}.pn-merek{padding:24px;border-right:0;border-bottom:6px solid #fbbf24}.pn-merek img{width:72px;height:72px}.pn-merek h2{font-size:20px}}
  body.pn-admin{display:block!important;margin:0!important;padding:0!important}
  body.pn-admin #dash{max-width:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}
  body.pn-admin #dash:not([hidden]){display:flex;flex-direction:column;min-height:100vh}
  .pn-form{text-align:left}
  .pn-form h1,.pn-form .pn-label,.pn-form h1+p{text-align:center!important}
  .pn-form .pn-label,.pn-form>div:first-child>div:first-child{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#b45309}
  .pn-form h1{font:800 20px/1.35 Inter,system-ui,sans-serif!important;color:#0f172a;margin:4px 0!important;padding:0!important;border:0!important;text-transform:none!important}
  .pn-form h1::after{display:none!important}
  .pn-form h1+p{font-size:13px;color:#64748b;margin:0 0 18px}
  .pn-form label{display:block;font:700 12px Inter,system-ui,sans-serif!important;color:#334155;text-align:left;margin:0 0 6px!important}
  .pn-form input[type=password]{box-sizing:border-box;width:100%!important;text-align:center;font-size:18px!important;letter-spacing:.2em;padding:12px!important;border:1px solid #cbd5e1!important;border-radius:12px!important;background:#fff!important}
  .pn-form button{display:block;box-sizing:border-box;width:100%!important;margin:16px 0 0!important;padding:13px!important;border:0;border-radius:12px!important;background:var(--tema,#991b1b)!important;color:#fff!important;font:700 14px Inter,system-ui,sans-serif!important;cursor:pointer}
  .pn-bulan{padding:8px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;cursor:pointer;margin:0 4px}
  @media print{.pn-pita,.pn-atas,.pn-sisi{display:none!important}}
  `));
  const logo = `<img src="${situs}logo.webp" alt="Logo SDN 05 Tekarang">`;
  const merek = (nama, ket) => buat('div', 'pn-merek', `${logo}<h2>${nama}</h2><p>${ket}</p>`);
  const sisi = menu => {
    const badan = buat('div', 'pn-badan'), aside = buat('aside', 'pn-sisi');
    menu.className = 'pn-menu';
    aside.append(menu);
    badan.append(aside);
    menu.addEventListener('click', () => badan.classList.remove('buka'));
    const ikon = buat('button', 'pn-ikon', '☰');
    ikon.type = 'button';
    ikon.setAttribute('aria-label', 'Buka menu');
    ikon.onclick = () => {
      if (matchMedia('(max-width:900px)').matches) return void badan.classList.toggle('buka');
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
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  const aset = document.getElementById('kunci');
  if (aset) {
    const form = aset.firstElementChild;
    form.className = 'pn-form';
    aset.classList.add('pn-masuk');
    aset.prepend(merek('Kelola BMD', 'SDN 05 Tekarang · Barang Milik Daerah, KIB, dan KIR'));
    document.body.classList.add('pn-admin');
    document.head.appendChild(buat('style', '', '#kunci[hidden]{display:none!important}body.pn-admin main{max-width:none;margin:0}.pn-menu button.on{background:var(--tema,#991b1b)!important;color:#fff!important}.pn-atas #sync{margin:0;font-size:11px;color:#64748b}'));
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    keluar.textContent = 'Keluar';
    const nav = document.querySelector('nav'), main = document.querySelector('main');
    const { badan, ikon } = sisi(nav);
    main.classList.add('pn-isi');
    badan.append(main);
    const atas = kepala(ikon, 'Kelola BMD', 'SDN 05 Tekarang · Barang Milik Daerah', [keluar]);
    atas.querySelector('.pn-judul').append(document.getElementById('sync'));
    document.querySelector('.pita')?.remove();
    document.querySelector('header').replaceWith(buat('div', 'pn-pita', '<span>Sistem Pengelolaan Barang Milik Daerah · SDN 05 Tekarang</span>'), atas, badan);
  } else if (dash) {
    const login = document.getElementById('login');
    const form = buat('div', 'pn-form');
    form.append(...login.childNodes);
    login.classList.add('pn-masuk');
    login.append(merek('Panel Pengelola', 'SDN 05 Tekarang · Berita, pengumuman, kalender, dan layanan'), form);
    document.body.classList.add('pn-admin');
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    const { badan, ikon } = sisi(dash.querySelector('.tab-menu-admin'));
    const isi = buat('div', 'pn-isi');
    isi.append(...dash.querySelectorAll(':scope > .panel-tab'));
    badan.append(isi);
    dash.querySelectorAll(':scope > h1, :scope > p, :scope > .kop-sekolah').forEach(x => x.remove());
    dash.prepend(buat('div', 'pn-pita', '<span>Sistem Pengelolaan Website Sekolah · SDN 05 Tekarang</span>'),
      kepala(ikon, 'Panel Pengelola SDN 05 Tekarang', 'Berita, Pengumuman, Kalender &amp; Layanan', [keluar]), badan);
  } else {
    const kunci = document.getElementById('layar-kunci-pin');
    const form = kunci.querySelector('form');
    form.classList.add('pn-form');
    kunci.classList.add('pn-masuk');
    kunci.prepend(merek('E-Surat', 'SDN 05 Tekarang · Tata naskah dinas, agenda surat, dan arsip digital'));
    const header = document.querySelector('header'), main = document.querySelector('main');
    const menu = document.getElementById('tab-btn-buat').parentElement, lama = menu.parentElement;
    const { badan, ikon } = sisi(menu);
    lama.remove();
    const segar = header.querySelector('[onclick="muatDataAwal()"]');
    const kunciBtn = document.getElementById('btn-kunci-aplikasi');
    segar.className = 'pn-tombol';
    kunciBtn.className = 'pn-tombol pn-keluar' + (kunciBtn.classList.contains('hidden') ? ' hidden' : '');
    kunciBtn.textContent = 'Keluar';
    const pita = header.previousElementSibling;
    header.replaceWith(kepala(ikon, 'E-Surat SDN 05 Tekarang', 'Tata Naskah Dinas, Agenda Surat &amp; Arsip Digital', [segar, kunciBtn]));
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
  label.textContent = 'Kunci Akses Sekolah';
  const bmd = !!aset;
  let nota = dash || bmd ? null : f.lastElementChild;
  if (dash || bmd) f.append(nota = buat('div', ''));
  nota.classList.add('pn-nota');
  nota.textContent = bmd ? 'Halaman ini khusus untuk pengelola barang.' : dash ? 'Halaman ini khusus untuk pengelola website.' : 'Surat ber-QR tetap bisa dicek publik tanpa kunci.';
  f.querySelector('.pn-ket').textContent = bmd ? 'Masukkan kunci akses untuk mengelola barang.' : dash ? 'Masukkan kunci akses untuk mengelola website.' : 'Masukkan kunci akses untuk membuka e-surat.';
  document.head.appendChild(buat('style', '', `
  body:has(.pn-masuk:not([hidden]):not(.hidden)){overflow:hidden}
  .pn-masuk .pn-form{width:min(360px,88%)!important;max-width:none!important;padding:24px 0!important;margin:0!important;background:none!important}
  .pn-masuk .pn-form>*{margin:0!important;text-align:center}
  .pn-masuk .pn-form .pn-label{font:800 11px/1.5 Inter,system-ui,sans-serif!important;letter-spacing:.08em;text-transform:uppercase;color:#b45309!important;text-align:center!important}
  .pn-masuk .pn-form h1{font:800 20px/1.35 Inter,system-ui,sans-serif!important;margin:4px 0!important}
  .pn-masuk .pn-form .pn-ket{font:400 13px/1.5 Inter,system-ui,sans-serif!important;color:#64748b!important;margin:0 0 18px!important}
  .pn-masuk .pn-form label{font:700 12px/1.5 Inter,system-ui,sans-serif!important;text-align:left!important}
  .pn-masuk .pn-form input[type=password]{height:48px;font:700 18px Inter,system-ui,sans-serif!important;margin:0!important;box-shadow:none}
  .pn-masuk .pn-form input[type=password]:focus{outline:none;border-color:var(--tema,#991b1b)!important}
  .pn-masuk .pn-form button{height:46px;padding:0!important;margin:16px 0 0!important;box-shadow:none!important;transform:none!important}
  .pn-masuk .pn-form .pn-nota{font:400 11px/1.6 Inter,system-ui,sans-serif!important;color:#94a3b8;margin:16px 0 0!important}
  .pn-masuk .pn-form p:empty{display:none}
  `));
  if (!dash && !bmd) f.querySelector('.pn-label').parentElement.style.cssText = 'margin:0!important';

  // tombol < > pada pilihan bulan di panel kalender
  const bulan = document.getElementById('saring-bulan');
  if (bulan) [['‹', -1, 'beforebegin', 'Bulan sebelumnya'], ['›', 1, 'afterend', 'Bulan berikutnya']].forEach(([tanda, arah, letak, nama]) => {
    const t = buat('button', 'pn-bulan', tanda);
    t.type = 'button';
    t.setAttribute('aria-label', nama);
    t.onclick = () => {
      const i = bulan.selectedIndex + arah;
      if (i >= 0 && i < bulan.options.length) { bulan.selectedIndex = i; bulan.onchange?.(); }
    };
    bulan.insertAdjacentElement(letak, t);
  });
})();
