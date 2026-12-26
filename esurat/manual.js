// Tab "Catat Surat Manual": nomor agenda untuk SK dan surat di luar generator
(() => {
  const q = id => document.getElementById(id);
  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.id = 'tab-btn-manual';
  tombol.className = 'tab-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap text-slate-700 cursor-pointer';
  tombol.textContent = 'Catat Surat Manual / SK';
  q('tab-btn-arsip').after(tombol);
  const kartu = 'bg-white rounded-2xl border border-slate-200 p-5 space-y-3';
  const merah = 'w-full bg-tema text-white font-bold text-sm py-3 rounded-xl cursor-pointer';
  const judul = 'block text-xs font-bold text-slate-700';
  document.querySelector('main').insertAdjacentHTML('beforeend', `
  <section id="panel-manual" class="tab-panel hidden"><div class="grid lg:grid-cols-2 gap-6 items-start">
    <form id="form-manual" class="${kartu}">
      <h2 class="text-lg font-extrabold">Catat surat manual / SK</h2>
      <label class="${judul}">Kelompok<select name="kelompok" class="input-baku">
        <option>SK Honor</option><option>SK Pembagian Tugas</option><option>SK Kepanitiaan</option><option>SK Kesiswaan</option><option>SK Kepegawaian</option><option>SK Lainnya</option><option>Surat Manual</option></select></label>
      <label class="${judul}">Tanggal surat<input type="date" name="tanggalSurat" required class="input-baku"></label>
      <label class="${judul}">Kode klasifikasi<input name="kode" value="400.3.5" required class="input-baku"></label>
      <label class="${judul}">Perihal / judul<input name="perihal" required class="input-baku"></label>
      <label class="${judul}">Penerima (satu nama per baris; lebih dari satu menjadi .1, .2)<textarea name="penerima" rows="4" required class="input-baku"></textarea></label>
      <label class="${judul}">Nomor sisipan (terisi sendiri jika tanggalnya mundur)<input type="number" name="sisipan" min="1" class="input-baku" readonly></label>
      <p id="info-mundur" class="text-xs text-amber-700 font-semibold"></p>
      <button class="${merah}">Ambil nomor dan catat</button>
      <pre id="hasil-manual" class="text-xs font-bold whitespace-pre-wrap"></pre>
    </form>
    <form id="form-scan" class="${kartu}">
      <h2 class="text-lg font-extrabold">Unggah hasil pindai surat yang telah ditandatangani</h2>
      <label class="${judul}">Surat tanpa hasil pindai<select name="id" id="pilih-scan" required class="input-baku"></select></label>
      <label class="${judul}">Berkas (PDF/JPG/PNG)<input type="file" id="file-scan" accept=".pdf,image/*" required class="input-baku"></label>
      <button class="${merah}">Unggah hasil pindai</button>
    </form>
  </div></section>`);

  function isiPilihan() {
    const sel = q('pilih-scan');
    sel.replaceChildren(...STATE.agendaKeluar.filter(r => r.Status_Kode === 'Manual' && r.Link_PDF === '-').map(r => {
      const o = new Option('', r.id);
      o.innerHTML = `${r.Nomor_Surat} — ${r.Tujuan_Penerima}`;
      return o;
    }));
  }
  tombol.onclick = () => { pilihTab('manual'); isiPilihan(); };

  async function kirim(data) {
    const r = await fetch(API, { method: 'POST', body: JSON.stringify({ ...data, pin: PIN_AKTIF }) });
    const h = await r.json();
    if (h.ok === false) throw Error(h.error);
    return h;
  }
  async function proses(pesan, kerja) {
    tampilLoading(true, pesan);
    try { await kerja(); muatDataAwal(true); }
    catch (e) { tampilAlert(e.message, 'error'); tampilLoading(false); }
  }
  q('form-manual').onsubmit = e => {
    e.preventDefault();
    const form = e.target;
    proses('Mencatat surat...', async () => {
      const h = await kirim({ ...Object.fromEntries(new FormData(form)), action: 'es_manual' });
      q('hasil-manual').textContent = 'Nomor:\n' + h.nomor.join('\n');
      form.elements.penerima.value = '';
      form.elements.perihal.value = '';
      tampilAlert(h.nomor.length + ' surat dicatat.', 'sukses');
    });
  };
  q('form-scan').onsubmit = e => {
    e.preventDefault();
    const file = q('file-scan').files[0];
    proses('Mengunggah hasil pindai…', async () => {
      const f = await bacaFileBase64(q('file-scan'));
      await kirim({ ...f, action: 'es_scan', id: q('pilih-scan').value });
      q('pilih-scan').selectedOptions[0]?.remove();
      q('file-scan').value = '';
      tampilAlert('Hasil pindai tersimpan.', 'sukses');
    });
  };

  // surat mundur: sisipkan setelah surat terakhir yang tanggalnya sama atau lebih lama
  const isian = q('form-manual').elements;
  isian.tanggalSurat.onchange = () => {
    isian.sisipan.value = '';
    q('info-mundur').textContent = '';
    const pilih = new Date(isian.tanggalSurat.value + 'T08:00:00');
    const surat = STATE.agendaKeluar.map(r => ({ urut: parseInt(r.No_Urut), t: parseTanggalIndo_(r.Tanggal_Surat) }))
      .filter(r => r.t && r.t.getFullYear() === pilih.getFullYear());
    if (!surat.some(r => r.t > pilih)) return;
    const dasar = Math.max(0, ...surat.filter(r => r.t <= pilih).map(r => r.urut));
    if (!dasar) return void (q('info-mundur').textContent = 'Tanggal ini lebih lama dari semua surat. Nomor baru akan dipakai.');
    isian.sisipan.value = dasar;
    q('info-mundur').textContent = 'Surat mundur: nomornya otomatis menjadi ' + String(dasar).padStart(3, '0') + ' ditambah huruf (hanya untuk satu penerima).';
  };

  // tombol ubah dan hapus pada tiap baris
  const teks = v => new DOMParser().parseFromString(v || '', 'text/html').documentElement.textContent;
  [['renderTabelKeluar', 'agendaKeluar', 'keluar', ['Perihal', 'Tujuan_Penerima']],
   ['renderTabelMasuk', 'agendaMasuk', 'masuk', ['Instansi_Pengirim', 'Perihal', 'Disposisi']],
   ['renderTabelArsip', 'arsipDigital', 'arsip', ['Judul_Dokumen', 'Kategori', 'Keterangan']]].forEach(([nama, kunci, id, kolom]) => {
    const asli = window[nama];
    window[nama] = () => {
      asli();
      const cari = (q('cari-' + id).value || '').toLowerCase();
      const data = STATE[kunci].filter(r => JSON.stringify(r).toLowerCase().includes(cari));
      const rows = q('tbody-' + id).rows;
      const tabel = 'es_' + id;
      data.forEach((r, i) => {
        const sel = rows[i].cells[rows[i].cells.length - 1];
        [['✏️', 'Ubah', () => {
          const baru = {};
          for (const k of kolom) {
            const v = prompt(k.replace('_', ' '), teks(r[k]));
            if (v === null) return;
            baru[k] = v;
          }
          proses('Menyimpan...', () => kirim({ action: 'es_ubah', tabel, id: r.id, versiData: r.versiData, data: baru }));
        }], ['🗑️', 'Hapus', () => {
          const label = teks(r.Nomor_Surat || r.No_Agenda || r.Kode_Arsip);
          if (confirm('Hapus ' + label + '? Data di database ikut terhapus dan tidak bisa dikembalikan.'))
            proses('Menghapus...', () => kirim({ action: 'es_hapus', tabel, id: r.id, versiData: r.versiData }));
        }]].forEach(([ikon, judulTombol, aksiTombol]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = ikon;
          b.title = judulTombol;
          b.setAttribute('aria-label', judulTombol);
          b.className = 'px-2 py-1 rounded bg-slate-100 cursor-pointer';
          b.onclick = aksiTombol;
          sel.append(' ', b);
        });
      });
    };
    window[nama]();
  });
})();
