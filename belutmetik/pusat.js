(() => {
  const judul = [
    'Ringkasan',
    'Pemantauan Aplikasi',
    'Pusat Notifikasi',
    'Evaluasi dan Tindak Lanjut',
    'Log Aktivitas',
    'Keamanan dan Sesi',
    'Cadangan dan Pemulihan',
    'Kesehatan Sistem',
  ];
  const nama = {
    humas: 'Kelola Humas',
    layanan: 'Pelayanan Publik',
    esurat: 'Kelola Surat',
    bmd: 'Kelola BMD',
    bos: 'Kelola BOS',
    mutu: 'Kelola Mutu',
  };
  const menu = document.querySelector('#dash .pn-menu');
  const area = document.createElement('section');
  area.className = 'panel-tab';
  document.querySelector('#dash .pn-isi').prepend(area);
  document.title = 'Belutmetik · SDN 05 Tekarang';
  document.querySelector('.pn-judul b').textContent = 'Belutmetik';
  document.querySelector('.pn-judul small').textContent = 'Pusat kendali SDN 05 Tekarang';
  const tambah = (el, tag, txt) => {
    const n = document.createElement(tag);
    n.textContent = txt;
    el.append(n);
    return n;
  };
  const api = (action, extra = {}) =>
    adminApi(action, { ...extra, password: sessionStorage.sdn05_admin_session });
  const waktu = (ms) =>
    ms ? new Date(ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB' : 'Belum tercatat';
  const existing = [...menu.querySelectorAll('[data-tab]')].filter((x) =>
    ['tab-dapodik', 'tab-personel', 'tab-akun', 'tab-link', 'tab-sandi'].includes(x.dataset.tab),
  );
  menu.replaceChildren();
  let seq = 0;
  async function buka(i, btn) {
    const id = ++seq;
    document.querySelectorAll('.panel-tab').forEach((x) => (x.hidden = x !== area));
    menu.querySelectorAll('button').forEach((x) => x.classList.toggle('aktif', x === btn));
    area.replaceChildren();
    tambah(area, 'h2', judul[i]);
    const p = tambah(area, 'p', 'Memuat…');
    try {
      const r = await api(i === 4 ? 'admin_log' : 'admin_pusat');
      if (id !== seq) return;
      p.remove();
      const tulis = (text) => tambah(area, 'p', text);
      if (i === 4) {
        if (!r.data.length) tulis('Belum ada aktivitas tercatat.');
        for (const x of r.data) tulis([waktu(x.ms), x.scope, x.aktor, x.aksi, x.hasil].join(' · '));
        return;
      }
      const pending = r.aplikasi.filter((x) => x.catatan && !x.selesai);
      if (i === 0)
        tulis(
          r.akun +
            ' akun pegawai · ' +
            r.aduan +
            ' pengaduan diterima · ' +
            pending.length +
            ' tindak lanjut terbuka',
        );
      if (i === 1) for (const x of r.aplikasi) tulis(nama[x.scope] + ' · Aktivitas terakhir ' + waktu(x.ms));
      if (i === 2) {
        tulis('Pengaduan berstatus diterima — ' + r.aduan);
        for (const x of pending) tulis(nama[x.scope] + ' — ' + x.catatan);
      }
      if (i === 3)
        for (const x of r.aplikasi) {
          const form = tambah(area, 'form', '');
          const label = tambah(form, 'label', nama[x.scope]);
          const note = tambah(label, 'textarea', '');
          note.maxLength = 1000;
          note.required = true;
          note.value = x.catatan || '';
          const done = tambah(tambah(form, 'label', 'Selesai '), 'input', '');
          done.type = 'checkbox';
          done.checked = !!x.selesai;
          const save = tambah(form, 'button', 'Simpan evaluasi');
          const status = tambah(form, 'p', '');
          form.onsubmit = async (e) => {
            e.preventDefault();
            save.disabled = true;
            try {
              await api('admin_evaluasi', {
                scope: x.scope,
                versi: x.versi,
                catatan: note.value,
                selesai: done.checked,
                permintaan: crypto.randomUUID(),
              });
              x.versi++;
              status.textContent = 'Evaluasi tersimpan.';
            } catch (err) {
              status.textContent = err.message;
            } finally {
              save.disabled = false;
            }
          };
        }
      if (i === 5) {
        tulis('Sesi berlaku, termasuk perangkat yang sedang tidak digunakan.');
        tulis('Belutmetik — ' + r.admin);
        for (const x of r.aplikasi) tulis(nama[x.scope] + ' — ' + x.sesi);
      }
      if (i === 6)
        tulis(
          (r.cadangan ? 'Cadangan BMD tercatat.' : 'Belum ada cadangan BMD tercatat.') +
            ' Integritas dan pemulihan belum diuji.',
        );
      if (i === 7) tulis('Worker merespons dan D1 dapat dibaca. Kuota dan penyimpanan R2 belum diperiksa.');
    } catch (err) {
      p.textContent = err.message;
    }
  }
  judul.forEach((txt, i) => {
    if ([0, 4, 6].includes(i))
      tambah(menu, 'div', { 0: 'Utama', 4: 'Keamanan', 6: 'Sistem' }[i]).className = 'pn-kategori';
    const b = tambah(menu, 'button', txt);
    b.className = 'tab-btn';
    b.onclick = () => buka(i, b);
  });
  tambah(menu, 'div', 'Data dan akses').className = 'pn-kategori';
  menu.append(...existing);
  const awal = () => menu.querySelector('button').click();
  window.addEventListener('pn-login-ok', awal);
  if (!document.querySelector('#dash').hidden) awal();
})();
