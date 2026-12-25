// Tab "Pengaturan": kelola template surat, pegawai, dan pengaturan sistem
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
  let isi = {};
  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.id = 'tab-btn-atur';
  tombol.className = 'tab-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap text-slate-700 cursor-pointer';
  tombol.textContent = '⚙ Pengaturan';
  q('tab-btn-arsip').parentElement.append(tombol);
  const panel = document.createElement('section');
  panel.id = 'panel-atur';
  panel.className = 'tab-panel hidden';
  const wadah = document.createElement('div');
  wadah.className = 'grid lg:grid-cols-3 gap-6 items-start';
  panel.append(wadah);
  document.querySelector('main').append(panel);

  async function kirim(data) {
    const r = await fetch(API, { method: 'POST', body: JSON.stringify({ ...data, pin: PIN_AKTIF }) });
    const h = await r.json();
    if (h.ok === false) throw Error(h.error);
    return h;
  }
  const buat = (tag, props) => Object.assign(document.createElement(tag), props);

  for (const [tabel, [judul, kolom]] of Object.entries(DAFTAR)) {
    const form = buat('form', { className: 'bg-white rounded-2xl border border-slate-200 p-5 space-y-3' });
    const pilih = buat('select', { className: 'input-baku font-bold' });
    pilih.setAttribute('aria-label', 'Pilih ' + judul);
    form.append(buat('h2', { className: 'text-base font-extrabold', textContent: judul }), pilih);
    const input = {};
    for (const [k, label, opsi] of kolom) {
      const el = buat(opsi ? 'select' : 'input', { className: 'input-baku' });
      opsi?.forEach(o => el.add(new Option(o)));
      input[k] = el;
      const l = buat('label', { className: 'block text-xs font-bold text-slate-700', textContent: label });
      l.append(el);
      form.append(l);
    }
    const simpan = buat('button', { className: 'w-full bg-tema text-white font-bold text-sm py-3 rounded-xl cursor-pointer', textContent: 'Simpan' });
    const hapus = buat('button', { type: 'button', className: 'w-full border border-red-200 text-tema font-bold text-sm py-2 rounded-xl cursor-pointer', textContent: '🗑️ Hapus' });
    form.append(simpan);
    if (tabel !== 'es_atur') form.append(hapus);
    wadah.append(form);

    const tampil = () => {
      const r = isi[tabel].find(x => x.id === pilih.value);
      for (const [k, , opsi] of kolom) input[k].value = r?.[k] ?? (opsi ? opsi[0] : '');
      hapus.hidden = !r;
    };
    pilih.onchange = tampil;
    form.isiUlang = id => {
      const daftar = isi[tabel].map(r => new Option(r.Nama_Jenis_Surat || r.Nama_Lengkap || r.Key, r.id));
      if (tabel !== 'es_atur') daftar.unshift(new Option('+ Tambah baru', ''));
      pilih.replaceChildren(...daftar);
      if (id) pilih.value = id;
      tampil();
    };
    const jalankan = async data => {
      tampilLoading(true, 'Menyimpan...');
      try {
        const h = await kirim({ tabel, id: pilih.value, ...data });
        await muat(tabel, h.id);
        muatDataAwal(true);
        tampilAlert('Tersimpan.', 'sukses');
      } catch (e) { tampilLoading(false); tampilAlert(e.message, 'error'); }
    };
    form.onsubmit = e => {
      e.preventDefault();
      jalankan({ action: 'es_master_simpan', data: Object.fromEntries(kolom.map(([k]) => [k, input[k].value])) });
    };
    hapus.onclick = () => {
      if (confirm('Hapus ' + pilih.selectedOptions[0].text + '?')) jalankan({ action: 'es_master_hapus' });
    };
  }

  async function muat(tabel, id) {
    isi = await kirim({ action: 'es_master' });
    [...wadah.children].forEach((f, i) => f.isiUlang(Object.keys(DAFTAR)[i] === tabel ? id : ''));
  }
  tombol.onclick = async () => {
    pilihTab('atur');
    tampilLoading(true, 'Memuat pengaturan...');
    try { await muat(); } catch (e) { tampilAlert(e.message, 'error'); }
    tampilLoading(false);
  };
})();
