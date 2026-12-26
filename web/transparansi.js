(async () => {
  const root = document.querySelector('#laporan'),
    filter = document.querySelector('#tahun');
  const uang = (n) => (n == null ? 'Belum tersedia' : 'Rp' + n.toLocaleString('id-ID'));
  const angka = (v) =>
    v.nilai == null ? 'Belum tersedia' : v.nilai.toLocaleString('id-ID') + (v.satuan === 'persen' ? '%' : '');
  const tambah = (parent, tag, text = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  };
  try {
    const r = await fetch(window.DATA_SEKOLAH.apiLink + '?action=transparansi', {
      signal: AbortSignal.timeout(15000),
    });
    const { ok, data } = await r.json();
    if (!ok || !Array.isArray(data)) throw Error();
    for (const tahun of new Set(data.map((d) => d.tahun))) filter.add(new Option(tahun, tahun));
    filter.onchange = () => {
      root.replaceChildren();
      for (const scope of ['bos', 'mutu', 'skm']) {
        tambah(
          root,
          'h2',
          { bos: 'Dana BOS', mutu: 'Rapor Pendidikan', skm: 'Indeks Kepuasan Masyarakat' }[scope],
        );
        const rows = data.filter(
          (d) => d.scope === scope && (!filter.value || filter.value === String(d.tahun)),
        );
        if (!rows.length) tambah(root, 'p', 'Belum ada laporan yang diterbitkan.');
        for (const d of rows) {
          const card = tambah(root, 'article');
          tambah(
            card,
            'strong',
            [d.sumber, d.periode || d.tahun, 'Versi ' + d.versi].filter(Boolean).join(' · '),
          );
          tambah(
            card,
            'div',
            'Diperbarui ' + new Date(d.ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
          );
          if (scope === 'bos') {
            if (d.versiRkas) tambah(card, 'p', 'RKAS per Tahap · Versi ' + d.versiRkas);
            for (const [label, n] of [
              ['Pagu', d.pagu],
              ['Penerimaan aktual', d.penerimaan.total],
              ['Realisasi kumulatif', d.realisasi],
              ['Sisa anggaran', d.sisa],
            ])
              tambah(card, 'p', label + ' — ' + uang(n));
            for (const x of d.penerimaan.rincian)
              tambah(card, 'div', x.tanggal + ' · Tahap ' + x.tahap + ' · ' + uang(x.nominal));
            const details = tambah(card, 'details');
            tambah(
              details,
              'summary',
              'Realisasi bulanan · ' + d.bulan.filter((x) => x.realisasi != null).length + ' dari 12 bulan',
            );
            for (const x of d.bulan)
              tambah(
                details,
                'p',
                new Date(d.tahun, x.bulan - 1, 1).toLocaleString('id-ID', { month: 'long' }) +
                  ' — ' +
                  uang(x.realisasi),
              );
            tambah(
              card,
              'small',
              'Kategori belanja belum terverifikasi. Sisa anggaran dihitung dari pagu dikurangi realisasi yang dilaporkan.',
            );
          } else if (scope === 'skm') {
            tambah(card, 'p', 'IKM ' + d.indeks + ' · Mutu ' + d.mutu + ' · ' + d.jumlah + ' respons');
            const details = tambah(card, 'details');
            tambah(details, 'summary', 'Nilai rata-rata per unsur');
            const unsur = [
              'Persyaratan',
              'Prosedur',
              'Waktu penyelesaian',
              'Biaya atau tarif',
              'Produk layanan',
              'Kompetensi',
              'Perilaku',
              'Pengaduan',
              'Sarana dan prasarana',
            ];
            d.rata.forEach((v, i) => tambah(details, 'p', unsur[i] + ' — ' + v));
          } else {
            for (const x of d.indikator)
              tambah(card, 'p', x.nama + ' — ' + angka(x.sekarang) + ' · Sebelumnya ' + angka(x.sebelumnya));
            if (d.belumTersedia.length)
              tambah(card, 'small', 'Belum tersedia — ' + d.belumTersedia.join(', '));
          }
        }
      }
    };
    filter.onchange();
  } catch {
    root.textContent = 'Laporan belum dapat dimuat. Silakan coba kembali.';
  }
})();
