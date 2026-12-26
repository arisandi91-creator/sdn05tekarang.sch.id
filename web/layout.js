/* =====================================================================
   PUSAT LAYOUT (HEADER, MENU NAVIGASI & FOOTER) — SDN 05 TEKARANG
   (Ubah struktur menu atau tampilan header/footer cukup di file ini)
   ===================================================================== */

(function () {
  const MENU_PORTAL = [
    { id: 'beranda', label: 'Beranda', labelMobile: 'Beranda', href: 'index.html' },
    { id: 'profil', label: 'Profil', labelMobile: 'Profil Sekolah', href: 'profil.html' },
    { id: 'berita', label: 'Berita', labelMobile: 'Berita & Media Sosial', href: 'berita.html' },
    { id: 'pengumuman', label: 'Pengumuman', labelMobile: 'Pengumuman', href: 'pengumuman.html' },
    { id: 'kalender', label: 'Kalender', labelMobile: 'Kalender Pendidikan', href: 'kalender.html' },
    { id: 'layanan', label: 'Layanan Digital', labelMobile: 'Layanan Digital', href: 'layanan.html' },
    { id: 'transparansi', label: 'Transparansi', labelMobile: 'Transparansi', href: 'transparansi.html' },
    { id: 'kontak', label: 'Kontak', labelMobile: 'Kontak & Lokasi', href: 'kontak.html' }
  ];

  function sinkronIdentitas(d) {
    document.querySelectorAll('[data-sekolah-teks]').forEach(n=>{n.textContent=d[n.dataset.sekolahTeks]??'';});
    document.querySelectorAll('[data-sekolah-logo]').forEach(n=>{n.alt='Logo '+d.namaSekolah;});
    document.querySelectorAll('[data-sekolah-akreditasi]').forEach(n=>{n.textContent='NPSN: '+d.npsn+' · Terakreditasi '+d.nilaiAkreditasi;});
    document.querySelectorAll('[data-sekolah-hakcipta]').forEach(n=>{n.textContent='© 2026 '+d.namaSekolah+' · '+d.lokasiSingkat;});
    document.querySelectorAll('[data-sekolah-sosial]').forEach(n=>{const k=n.dataset.sekolahSosial, url=d['link'+k];n.hidden=!url;if(url)n.href=url;else n.removeAttribute('href');if(n.hasAttribute('data-sekolah-handle'))n.textContent=k+(d['handle'+k]?' ('+d['handle'+k]+')':'');});
  }
  function renderHeader(d, halamanAktif) {
    const slotHeader = document.getElementById('slot-header');
    if (!slotHeader) return;

    const tombolDesktop = MENU_PORTAL.map(item => {
      const aktif = item.id === halamanAktif;
      const kelas = aktif
        ? 'bg-tema text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100';
      return `<a href="${item.href}" class="px-3 py-1 rounded-full text-xs font-semibold transition ${kelas}"${aktif ? ' aria-current="page"' : ''}>${item.label}</a>`;
    }).join('');

    const tombolMobile = MENU_PORTAL.map(item => {
      const aktif = item.id === halamanAktif;
      const kelas = aktif
        ? 'bg-tema text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100';
      return `<a href="${item.href}" class="w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold block transition ${kelas}"${aktif ? ' aria-current="page"' : ''}>${item.labelMobile}</a>`;
    }).join('');

    slotHeader.outerHTML = `
      <!-- 1. PITA IDENTITAS ATAS (UKURAN NORMAL) -->
      <div class="bg-tema text-white text-xs border-b-2 border-amber-400/80">
        <div class="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="inline-flex items-center gap-1.5 font-medium truncate">
              <svg class="w-3.5 h-3.5 shrink-0 text-amber-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span class="truncate" data-sekolah-teks="lokasiSingkat">${d.lokasiSingkat}</span>
            </span>
          </div>
          <div class="hidden sm:flex items-center gap-2.5 text-xs opacity-95 shrink-0">
            <a data-sekolah-sosial="Facebook" href="${d.linkFacebook}" target="_blank" rel="noopener" class="hover:underline font-medium">Facebook</a>
            <span class="opacity-50">•</span>
            <a data-sekolah-sosial="Instagram" href="${d.linkInstagram}" target="_blank" rel="noopener" class="hover:underline font-medium">Instagram</a>
            <span class="opacity-50">•</span>
            <a data-sekolah-sosial="YouTube" href="${d.linkYouTube}" target="_blank" rel="noopener" class="hover:underline font-medium">YouTube</a>
          </div>
        </div>
      </div>

      <!-- 2. HEADER & NAVIGASI UTAMA (PUTIH RAMPING / COMPACT) -->
      <header id="main-header" class="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-shadow duration-200 shadow-xs">
        <div class="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between gap-3">
          <a href="index.html" class="flex items-center gap-2 group min-w-0">
            <div class="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0">
              <img src="img/logo.webp" data-sekolah-logo alt="Logo ${d.namaSekolah}" class="w-full h-full object-contain"
                   onload="perbaruiFavicon(this.src)"
                   onerror="cobaGambarLain(this, ['logo.png','logo.jpg','logo.jpeg','img/logo.webp','Logo.png','LOGO.PNG','logo.JPG','logo.JPEG'], () => { this.style.display='none'; this.nextElementSibling.style.display='flex'; });">
              <div class="hidden w-full h-full items-center justify-center text-tema font-extrabold text-xs">
                SD
              </div>
            </div>
            <div class="min-w-0">
              <div data-sekolah-teks="namaSekolah" class="font-extrabold text-slate-900 text-xs sm:text-sm leading-tight truncate group-hover-text-tema transition">
                ${d.namaSekolah}
              </div>
              <div data-sekolah-teks="subjudul" class="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate leading-tight">
                ${d.subjudul}
              </div>
            </div>
          </a>

          <!-- Menu Desktop -->
          <nav class="hidden md:flex items-center gap-1" aria-label="Navigasi Utama">
            ${tombolDesktop}
          </nav>

          <!-- Tombol Menu Mobile -->
          <button id="btn-menu-mobile" onclick="toggleMenuMobile()" aria-label="Buka Menu" aria-expanded="false" aria-controls="menu-mobile" class="md:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 transition cursor-pointer shrink-0">
            <svg id="ikon-buka" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
            <svg id="ikon-tutup" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Dropdown Menu Mobile -->
        <div id="menu-mobile" class="hidden md:hidden bg-white border-t border-slate-100 px-4 py-2 space-y-1 shadow-lg">
          ${tombolMobile}
        </div>
      </header>
    `;

    window.addEventListener('scroll', () => {
      const headerEl = document.getElementById('main-header');
      if (!headerEl) return;
      if (window.scrollY > 12) {
        headerEl.classList.add('shadow-md');
      } else {
        headerEl.classList.remove('shadow-md');
      }
    }, { passive: true });
  }

  function renderFooter(d) {
    const slotFooter = document.getElementById('slot-footer');
    if (!slotFooter) return;

    const daftarLinkFooter = MENU_PORTAL.map(item => `
      <li><a href="${item.href}" class="hover:text-white transition">${item.labelMobile}</a></li>
    `).join('');

    slotFooter.innerHTML = `
      <footer class="bg-footer-tema text-rose-100/90 border-t-4 border-amber-400 mt-auto">
        <div class="max-w-6xl mx-auto px-4 py-10 grid sm:grid-cols-2 lg:grid-cols-12 gap-8 text-xs sm:text-sm">
          <!-- Kolom 1: Identitas Singkat -->
          <div class="lg:col-span-5 space-y-3">
            <div class="flex items-center gap-3">
              <img src="img/logo.webp" data-sekolah-logo alt="Logo ${d.namaSekolah}" class="w-9 h-9 object-contain shrink-0" onerror="this.style.display='none'">
              <div>
                <div data-sekolah-teks="namaSekolah" class="font-extrabold text-white text-base">${d.namaSekolah}</div>
                <div data-sekolah-akreditasi class="text-xs text-amber-300 font-semibold">NPSN: ${d.npsn} · Terakreditasi ${d.nilaiAkreditasi}</div>
              </div>
            </div>
            <p data-sekolah-teks="alamat" class="text-rose-100/75 text-xs leading-relaxed">${d.alamat}</p>
          </div>

          <!-- Kolom 2: Navigasi Portal -->
          <div class="lg:col-span-4 space-y-2.5">
            <div class="font-bold text-amber-300 text-xs uppercase tracking-wider">Navigasi Portal</div>
            <ul class="space-y-1.5 text-rose-100/80 text-xs sm:text-sm">
              ${daftarLinkFooter}
            </ul>
          </div>

          <!-- Kolom 3: Kanal Resmi -->
          <div class="lg:col-span-3 space-y-2.5">
            <div class="font-bold text-amber-300 text-xs uppercase tracking-wider">Kanal Resmi</div>
            <ul class="space-y-1 text-rose-100/80 text-xs sm:text-sm">
              <li><a data-sekolah-sosial="Facebook" href="${d.linkFacebook}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>Facebook (${d.handleFacebook})</a></li>
              <li><a data-sekolah-sosial="Instagram" href="${d.linkInstagram}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>Instagram (${d.handleInstagram})</a></li>
              <li><a data-sekolah-sosial="YouTube" href="${d.linkYouTube}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>YouTube (${d.handleYouTube})</a></li>
            </ul>
          </div>
        </div>

        <div class="border-t border-white/10">
          <div class="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-rose-200/70">
            <div data-sekolah-hakcipta>© 2026 ${d.namaSekolah} · ${d.lokasiSingkat}</div>
            <div>Portal Resmi Informasi &amp; Pelayanan Publik</div>
          </div>
        </div>
      </footer>
    `;
  }

  window.toggleMenuMobile = function () {
    const menu = document.getElementById('menu-mobile');
    const ikonBuka = document.getElementById('ikon-buka');
    const ikonTutup = document.getElementById('ikon-tutup');
    if (!menu) return;

    const tersembunyi = menu.classList.toggle('hidden');
    const tombol = document.getElementById('btn-menu-mobile');
    if (tombol) {
      tombol.setAttribute('aria-expanded', String(!tersembunyi));
      tombol.setAttribute('aria-label', tersembunyi ? 'Buka Menu' : 'Tutup Menu');
    }
    if (ikonBuka && ikonTutup) {
      ikonBuka.classList.toggle('hidden', !tersembunyi);
      ikonTutup.classList.toggle('hidden', tersembunyi);
    }
  };

  window.sesuaikanLebarFacebook = function (idWadah, idIframe, tinggi, smallHeader) {
    const d = window.DATA_SEKOLAH || {};
    const wadah = document.getElementById(idWadah);
    const iframe = document.getElementById(idIframe);
    if (!wadah || !iframe) return;

    const lebarWadah = Math.floor(wadah.clientWidth || 300);
    if (lebarWadah <= 0) return;

    const lebarValid = Math.min(500, Math.max(180, lebarWadah));
    if (!d.linkFacebook) { iframe.hidden=true;iframe.removeAttribute('src');return; }
    iframe.hidden=false;
    const urlPage = encodeURIComponent(d.linkFacebook);
    const srcBaru = `https://www.facebook.com/plugins/page.php?href=${urlPage}&tabs=timeline&width=${lebarValid}&height=${tinggi}&small_header=${smallHeader}&adapt_container_width=true&hide_cover=false&show_facepile=${!smallHeader}`;

    if (iframe.getAttribute('width') !== String(lebarValid) || iframe.getAttribute('src') !== srcBaru) {
      iframe.width = lebarValid;
      iframe.height = tinggi;
      iframe.src = srcBaru;
    }
  };

  function inisialisasiLayout() {
    const d = window.DATA_SEKOLAH;
    if (!d) return;
    const halamanAktif = (document.body.dataset.halaman || 'beranda').toLowerCase();
    renderHeader(d, halamanAktif);
    renderFooter(d);
    if(window.muatDataPortal)window.muatDataPortal().then(sinkronIdentitas);
    tampilkanLink(d);
    tampilkanPengumuman(d);
  }

  async function tampilkanPengumuman(d) {
    const header=document.getElementById('main-header');
    if(!header||!d.apiLink)return;
    try{
      const j=await window.ambilDataPublik('pengumuman_list');
      const rows=Array.isArray(j.data)&&j.ok?j.data:[];
      if(!rows.length)return;
      const bar=document.createElement('div');bar.className='portal-pengumuman';
      bar.innerHTML='<div class="portal-pengumuman-inner"><a class="portal-pengumuman-label" href="pengumuman.html"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14zM7 15l2 6h3l-2-5"/></svg><span>Pengumuman</span></a><div class="portal-pengumuman-window"><div class="portal-pengumuman-track"></div></div><button type="button" class="portal-pengumuman-pause" aria-label="Jeda teks berjalan">Ⅱ</button></div>';
      const track=bar.querySelector('.portal-pengumuman-track'),view=bar.querySelector('.portal-pengumuman-window'),btn=bar.querySelector('button');
      const group=document.createElement('div');group.className='portal-pengumuman-group';
      for(const x of rows){const a=document.createElement('a');a.href='pengumuman.html?id='+encodeURIComponent(x.id);a.textContent=(x.sifat&&x.sifat!=='Biasa'?x.sifat+' · ':'')+x.judul+(x.batas?' — Batas '+new Date(x.batas+'T12:00:00Z').toLocaleDateString('id-ID',{timeZone:'Asia/Pontianak',day:'numeric',month:'short',year:'numeric'}):'');group.append(a);}
      const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
      track.append(group,copy);header.after(bar);
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let paused=false;
      function ukur(){const w=group.getBoundingClientRect().width;const jalan=!motion.matches&&w>view.clientWidth;bar.classList.toggle('berjalan',jalan);bar.style.setProperty('--jarak-teks',w+'px');bar.style.setProperty('--durasi-teks',Math.max(12,w/42)+'s');btn.hidden=!jalan;}
      btn.onclick=()=>{paused=!paused;bar.classList.toggle('jeda',paused);btn.textContent=paused?'▶':'Ⅱ';btn.setAttribute('aria-label',paused?'Lanjutkan teks berjalan':'Jeda teks berjalan');};
      motion.addEventListener('change',ukur);new ResizeObserver(ukur).observe(view);new ResizeObserver(ukur).observe(group);ukur();
    }catch(e){}
  }

  async function tampilkanLink(d) {
    const grid = document.querySelector('#slot-footer footer > div');
    if (!d.apiLink || !grid) return;
    try {
      const daftar = await window.ambilDataPublik('aplikasi');
      if (!daftar.length) return;
      const kotak = document.createElement('div');
      kotak.style.gridColumn = '1 / -1';
      kotak.innerHTML = '<div class="font-bold text-amber-300 text-xs uppercase tracking-wider">Aplikasi Sekolah</div>';
      daftar.forEach(x => {
        const a = document.createElement('a');
        a.textContent = x.nama;
        a.href = x.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = 'hover:text-white transition';
        a.style.cssText = 'display:inline-block;margin:10px 24px 0 0';
        kotak.append(a);
      });
      grid.append(kotak);
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inisialisasiLayout);
  } else {
    inisialisasiLayout();
  }
})();