import { menu, render } from './tugas.mjs';
const scope = document.body.dataset.tugas,
  key = scope + '_session',
  api = 'https://sdn05-api.arisandi91.workers.dev/';
const q = (id) => document.getElementById(id),
  main = document.querySelector('main'),
  nav = document.querySelector('nav');
const el = (parent, tag, text = '', props = {}) => {
  const n = Object.assign(document.createElement(tag), { textContent: text }, props);
  parent.append(n);
  return n;
};
const field = (parent, label, key, type = 'text', value = '') => {
  const wrap = el(parent, 'label', label);
  const n = el(wrap, Array.isArray(type) ? 'select' : type === 'textarea' ? 'textarea' : 'input', '', {
    name: key,
  });
  if (Array.isArray(type)) for (const v of type) el(n, 'option', v, { value: v });
  else if (type !== 'textarea') n.type = type;
  if (type === 'checkbox') n.checked = !!value;
  else if (type !== 'file') n.value = value ?? '';
  return n;
};
async function call(action, extra = {}) {
  const r = await fetch(api, {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ action, scope, pin: sessionStorage[key], ...extra }),
  });
  const j = await r.json();
  if (!j.ok) throw Error(j.error || 'Layanan tidak tersedia.');
  return j;
}
let widget,
  profil,
  seq = 0;
q('keluar').onclick = async () => {
  try {
    await call(scope + '_logout');
  } finally {
    sessionStorage.removeItem(key);
    location.reload();
  }
};
function buka(tabel, offset = 0) {
  const id = ++seq;
  for (const b of nav.children) b.classList.toggle('on', b.dataset.p === tabel);
  const area = document.createElement('section');
  main.replaceChildren(area);
  el(area, 'h1', menu[tabel]);
  const status = el(area, 'div', 'Memuat…', { role: 'status' });
  const ulang = () => {
    if (seq === id) buka(tabel, offset);
  };
  const edit = profil.izin === 1;
  const ui = { area, status, tabel, offset, edit, el, field, call, ulang };
  if (tabel === 'skm')
    return import('./skm.mjs').then((m) => m.panelIKM(ui)).catch((err) => (status.textContent = err.message));
  if (['humas', 'layanan'].includes(scope)) {
    const tahun = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 4));
    async function muat(y) {
      const r = await call('operasi_baca', { tabel, offset, tahun: y });
      if (tabel === 'ringkasan') {
        status.textContent = 'Jumlah entri menurut jenis konten';
        for (const [k, n] of Object.entries(r.data))
          el(area, 'button', menu[k] + ' · ' + n, { onclick: () => buka(k) });
        return;
      }
      if (tabel === 'dokumentasi') {
        status.textContent = 'Media berita dan tayangan foto · ' + r.data.length + ' foto';
        for (const x of r.data) {
          const item = el(area, 'article');
          el(item, 'p', x.asal + ' · ' + x.judul);
          if (/^https:\/\//.test(x.gambar))
            el(item, 'img', '', {
              alt: x.judul,
              src: x.gambar,
              loading: 'lazy',
              width: 240,
              referrerPolicy: 'no-referrer',
            }).style.maxWidth = '100%';
        }
        return;
      }
      status.textContent = r.n + ' entri' + (edit ? '' : ' · Pemantau');
      if (tabel === 'survei') {
        area.querySelector('article')?.remove();
        const box = el(area, 'article');
        el(
          box,
          'p',
          r.ikm
            ? 'IKM ' + r.ikm.indeks + ' · Mutu ' + r.ikm.mutu + ' · ' + r.ikm.jumlah + ' respons valid'
            : 'Belum ada respons valid.',
        );
        el(box, 'p', r.dilewati + ' respons tidak lengkap tidak dihitung.');
        r.ikm?.rata.forEach((n, i) => el(box, 'div', 'Unsur ' + (i + 1) + ' — ' + n));
        return;
      }
      if (!edit && scope === 'layanan') return;
      if (edit && scope === 'humas') el(area, 'button', 'Tambah', { onclick: () => form({}) });
      function form(row) {
        area.querySelector('form')?.remove();
        const f = el(area, 'form');
        const inputs = render({ ...ui, f, row });
        const save = el(f, 'button', 'Simpan', { type: 'submit' });
        const msg = el(f, 'p', '', { role: 'alert' });
        const id = row.id || crypto.randomUUID();
        f.onsubmit = async (e) => {
          e.preventDefault();
          save.disabled = true;
          try {
            const data = { id };
            for (const n of inputs) {
              if (n.type === 'file') {
                const file = n.files[0];
                if (!file) continue;
                if (file.size > 1000000) throw Error('Foto maksimal 1 MB.');
                data.foto = await new Promise((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result);
                  reader.onerror = reject;
                  reader.readAsDataURL(file);
                });
              } else data[n.name] = n.type === 'checkbox' ? n.checked : n.value;
            }
            await call('operasi_simpan', { tabel, versi: row.versi || '', data });
            ulang();
          } catch (err) {
            msg.textContent = err.message;
          } finally {
            save.disabled = false;
          }
        };
        f.scrollIntoView();
      }
      for (const row of r.rows) {
        const box = el(area, 'article');
        el(box, 'strong', row.judul || row.tiket || row.nama || 'Entri');
        for (const k of [
          'created_at',
          'tanggal',
          'status',
          'isi',
          'asal',
          'maksud',
          'permasalahan',
          'temuan',
          'saran',
          'tindak_lanjut',
          'keterangan',
          'tanggapan',
        ])
          if (row[k]) el(box, 'p', row[k]);
        if (edit) el(box, 'button', 'Kelola', { onclick: () => form(row) });
        if (edit && scope === 'humas') {
          const btn = el(box, 'button', 'Hapus');
          btn.onclick = async () => {
            if (!confirm('Hapus “' + row.judul + '” dari daftar? Salinan internal disimpan.')) return;
            btn.disabled = true;
            try {
              await call('operasi_hapus', {
                tabel,
                versi: row.versi,
                data: { id: row.id },
                konfirmasi: true,
              });
              ulang();
            } catch (err) {
              el(box, 'p', err.message, { role: 'alert' });
              btn.disabled = false;
            }
          };
        }
      }
      if (offset) el(area, 'button', 'Sebelumnya', { onclick: () => buka(tabel, offset - 20) });
      if (offset + 20 < r.n) el(area, 'button', 'Berikutnya', { onclick: () => buka(tabel, offset + 20) });
    }
    if (tabel === 'survei') {
      const y = field(area, 'Tahun survei lama', 'tahun', 'number', tahun);
      y.onchange = () => muat(Number(y.value)).catch((err) => (status.textContent = err.message));
    }
    muat(tahun).catch((err) => (status.textContent = err.message));
  } else render(ui).catch((err) => (status.textContent = err.message));
}
async function mulai() {
  if (sessionStorage[key]) {
    try {
      profil = await window.pnProfilTugas();
    } catch (err) {
      q('kmsg').textContent = err.message;
      sessionStorage.removeItem(key);
    }
    if (profil) {
      q('kunci').hidden = true;
      main.inert = false;
      window.dispatchEvent(new Event('pn-login-ok'));
      for (const [t, label] of Object.entries(menu)) {
        const b = el(nav, 'button', label, { onclick: () => buka(t) });
        b.dataset.p = t;
        window.pnIkonMenu(b,t);
      }
      return buka(Object.keys(menu)[0]);
    }
  }
  widget = await aksesWidget(scope, '#widget', api);
}
q('buka').closest('form').onsubmit = async (e) => {
  e.preventDefault();
  q('buka').disabled = true;
  try {
    sessionStorage[key] = await aksesMasuk(scope, q('kpin').value, widget, api);
    q('kpin').value = '';
    await mulai();
  } catch (err) {
    q('kmsg').textContent = err.message;
  } finally {
    q('buka').disabled = false;
  }
};
mulai().catch((err) => (q('kmsg').textContent = err.message));
