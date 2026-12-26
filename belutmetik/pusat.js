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
  const login=document.getElementById('login')
  login.querySelector('h1').textContent='Belutmetik'
  login.querySelector('.pn-ket').textContent='Masuk dengan akun Super Admin.'
  login.querySelector('.pn-nota').textContent='Khusus Super Admin SDN 05 Tekarang.'
  login.querySelector('.pn-merek h2').textContent='Belutmetik'
  login.querySelector('.pn-merek p').textContent='Pusat kendali SDN 05 Tekarang'
  document.querySelector('#dash .pn-pita span').textContent='Belutmetik · SDN 05 Tekarang'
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
    ['tab-profil', 'tab-dapodik', 'tab-personel', 'tab-akun', 'tab-link', 'tab-sandi'].includes(x.dataset.tab),
  );
  menu.replaceChildren();
  let seq = 0;
  let filter = {};
  function unduh(data, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function buka(i, btn) {
    const id = ++seq;
    document.querySelectorAll('.panel-tab').forEach((x) => (x.hidden = x !== area));
    menu.querySelectorAll('button').forEach((x) => x.classList.toggle('aktif', x === btn));
    area.replaceChildren();
    tambah(area, 'h2', judul[i]);
    const p = tambah(area, 'p', 'Memuat…');
    try {
      const r = await api(i === 4 ? 'admin_log' : 'admin_pusat', i === 4 ? filter : {});
      if (id !== seq) return;
      p.remove();
      const tulis = (text) => tambah(area, 'p', text);
      if (i === 4) {
        const form = tambah(area, 'form', '');
        const select = tambah(tambah(form, 'label', 'Aplikasi '), 'select', '');
        for (const [key, text] of Object.entries({ '': 'Semua', admin: 'Belutmetik', ...nama }))
          tambah(select, 'option', text).value = key;
        select.value = filter.scope || '';
        const aksi = tambah(tambah(form, 'label', 'Tindakan '), 'input', '');
        aksi.value = filter.aksi || '';
        tambah(form, 'button', 'Terapkan');
        form.onsubmit = (e) => {
          e.preventDefault();
          filter = { scope: select.value, aksi: aksi.value.trim() };
          buka(i, btn);
        };
        if (!r.data.length) tulis('Belum ada aktivitas tercatat.');
        for (const x of r.data) tulis([waktu(x.ms), x.scope, x.aktor, x.aksi, x.hasil].join(' · '));
        if (r.data.length === 25)
          tambah(area, 'button', 'Lebih lama').onclick = () => {
            filter.sebelum = r.data.at(-1).id;
            buka(i, btn);
          };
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
      if (i === 1) {
        for (const x of r.aplikasi) tulis(nama[x.scope] + ' · Aktivitas terakhir ' + waktu(x.ms));
        tambah(area, 'button', 'Unduh ringkasan').onclick = () =>
          unduh(
            r.aplikasi.map(({ scope, ms, sesi }) => ({ aplikasi: nama[scope], terakhir: waktu(ms), sesi })),
            'pemantauan.json',
          );
      }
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
      if (i === 5) {
        const sessions = await api('admin_sesi');
        if (id !== seq) return;
        for (const x of sessions.data) {
          const row = tulis(
            x.nama + ' · ' + x.jumlah + ' sesi · Berakhir paling lambat ' + waktu(x.akhir) + ' ',
          );
          const cabut = tambah(row, 'button', 'Cabut semua sesi pegawai');
          cabut.onclick = async () => {
            if (!confirm('Akhiri seluruh sesi dan kode pindah milik ' + x.nama + '?')) return;
            cabut.disabled = true;
            try {
              await api('admin_cabut_sesi', { id: x.id, konfirmasi: true });
              await buka(i, btn);
            } catch (err) {
              cabut.disabled = false;
              alert(err.message);
            }
          };
        }
      }
      if (i === 6) {
        const ekspor = tambah(area, 'button', 'Unduh cadangan BMD saat ini');
        ekspor.onclick = async () => {
          if (!confirm('Berkas berisi data internal. Simpan hanya di penyimpanan privat sekolah. Lanjutkan?'))
            return;
          ekspor.disabled = true;
          try {
            const { data } = await api('admin_cadangan_bmd', { konfirmasi: true });
            unduh(data, 'BMD-privat-rev-' + data.rev + '.json');
          } catch (err) {
            alert(err.message);
          } finally {
            ekspor.disabled = false;
          }
        };
      }
      if (i === 6)
        tulis(
          (r.cadangan ? 'Cadangan BMD tercatat.' : 'Belum ada cadangan BMD tercatat.') +
            ' Sebelum pemulihan, uji berkas di lingkungan terpisah.',
        );
      if (i === 7) tulis('Worker merespons dan D1 dapat dibaca. Kuota dan penyimpanan R2 belum diperiksa.');
    } catch (err) {
      if (id === seq) {
        p.textContent = err.message;
        area.append(p);
      }
    }
  }
  judul.forEach((txt, i) => {
    if ([0, 4, 6].includes(i))
      tambah(menu, 'div', { 0: 'Utama', 4: 'Keamanan', 6: 'Sistem' }[i]).className = 'pn-kategori';
    const b = tambah(menu, 'button', txt);
    b.className = 'tab-btn';
    window.pnIkonMenu(b,['ringkas','pantau','notifikasi','evaluasi','log','keamanan','cadangan','kesehatan'][i]);
    b.onclick = () => buka(i, b);
  });
  tambah(menu, 'div', 'Data dan akses').className = 'pn-kategori';
  menu.append(...existing);
  const awal = () => menu.querySelector('button').click();
  window.addEventListener('pn-login-ok', awal);
  if (!document.querySelector('#dash').hidden) awal();
})();
