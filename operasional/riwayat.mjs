export function riwayat({ box, el, call, edit, versi, baca, tahun, sumber }) {
  if (!versi) return;
  const details = el(box, 'details');
  el(details, 'summary', 'Riwayat dan pemulihan publikasi');
  const panel = el(details, 'div');
  details.ontoggle = async () => {
    if (!details.open || panel.childElementCount) return;
    const msg = el(panel, 'p', 'Memuat…');
    try {
      const { data } = await call('laporan_riwayat', { tahun, sumber });
      msg.textContent =
        'Maksimal 30 versi terbaru. Pemulihan hanya mengubah publikasi portal. Data kerja dipertahankan.';
      const aktif = data.find((x) => x.terbit);
      for (const x of data) {
        const p = el(
          panel,
          'p',
          'Versi ' +
            x.versi +
            ' · ' +
            new Date(x.ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) +
            ' WIB · ' +
            (x === aktif ? 'Publik aktif' : x.terbit ? 'Pernah terbit' : 'Privat') +
            (x.asal ? ' · Dari versi ' + x.asal : ''),
        );
        if (!edit || !x.terbit || x === aktif) continue;
        const btn = el(p, 'button', 'Pulihkan publikasi');
        const permintaan = crypto.randomUUID();
        btn.onclick = async () => {
          if (!confirm('Terbitkan kembali ringkasan versi ' + x.versi + ' untuk ' + tahun + '?')) return;
          btn.disabled = true;
          try {
            await call('laporan_pulihkan', { versi, tahun, sumber, asal: x.versi, terbit: true, permintaan });
            await baca();
          } catch (err) {
            msg.textContent = err.message;
            btn.disabled = false;
          }
        };
      }
    } catch (err) {
      msg.textContent = err.message;
    }
  };
}
