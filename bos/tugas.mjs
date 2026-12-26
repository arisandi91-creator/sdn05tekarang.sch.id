import { riwayat } from './riwayat.mjs';
export const menu = { ringkas: 'Ringkasan BOS', impor: 'Impor PDF', penerimaan: 'Penerimaan Aktual' };
export async function render({ area, status, tabel, edit, el, field, call }) {
  const y = field(area, 'Tahun anggaran', 'tahun', 'number', new Date().getFullYear());
  const s = field(area, 'Sumber dana', 'sumber', ['BOS Reguler', 'BOS Kinerja'], 'BOS Reguler');
  const box = el(area, 'section');
  const uang = (x) => (x == null ? 'Belum tersedia' : 'Rp' + x.toLocaleString('id-ID'));
  let seq = 0;
  async function baca() {
    const id = ++seq;
    const tahun = Number(y.value),
      sumber = s.value;
    box.replaceChildren();
    const { versi, ringkasan: r } = await call('laporan_baca', { tahun, sumber });
    if (id !== seq) return;
    status.textContent = versi ? 'Versi tersimpan: ' + versi : 'Belum ada laporan.';
    el(box, 'h2', 'Penerimaan aktual · ' + uang(r?.penerimaan?.total));
    if (tabel === 'impor' && edit)
      return (await import('./impor.mjs')).impor({ box, el, field, sumber, tahun, versi, r, call, baca });
    if (tabel === 'ringkas') {
      riwayat({ box, el, call, edit, versi, baca, tahun, sumber });
      el(box, 'p', 'Pagu RKAS per Tahap — ' + uang(r?.pagu));
      el(box, 'p', 'Realisasi Buku Pembantu Rincian Objek Belanja — ' + uang(r?.realisasi));
      el(box, 'p', 'Sisa anggaran — ' + uang(r?.sisa));
      for (const x of r?.bulan || []) el(box, 'p', 'Bulan ' + x.bulan + ' — ' + uang(x.realisasi));
      return;
    }
    if (!edit) {
      for (const x of r?.penerimaan?.rincian || [])
        el(box, 'p', x.tanggal + ' · Tahap ' + x.tahap + ' · ' + uang(x.nominal));
      return;
    }
    const form = el(box, 'form');
    const daftar = el(form, 'div');
    let permintaan = crypto.randomUUID();
    function tambah(x = {}) {
      const row = el(daftar, 'article');
      for (const [k, type, title] of [
        ['tanggal', 'date', 'Tanggal diterima'],
        ['tahap', ['1', '2'], 'Tahap'],
        ['nominal', 'number', 'Nominal rupiah'],
      ]) {
        const n = field(row, title, k, type, x[k] ?? (k === 'tahap' ? 1 : ''));
        n.required = true;
        if (k === 'nominal') n.min = 1;
      }
      el(row, 'button', 'Keluarkan dari daftar', {
        type: 'button',
        onclick: () => {
          row.remove();
          permintaan = crypto.randomUUID();
        },
      });
    }
    for (const x of r?.penerimaan?.rincian || []) tambah(x);
    el(form, 'button', 'Tambah pencairan', { type: 'button', onclick: () => tambah() });
    el(
      form,
      'p',
      'Catat dana yang benar-benar diterima. Saldo awal dan pemindahan antarrekening tidak dihitung.',
    );
    const btn = el(form, 'button', 'Simpan privat');
    const msg = el(form, 'p', '', { role: 'alert' });
    form.oninput = () => (permintaan = crypto.randomUUID());
    form.onsubmit = async (e) => {
      e.preventDefault();
      const penerimaan = Array.from(daftar.children, (row) => {
        const [a, b, c] = row.querySelectorAll('input,select');
        return { tanggal: a.value, tahap: Number(b.value), nominal: Number(c.value) };
      });
      if (!penerimaan.length) {
        msg.textContent = 'Tambahkan pencairan terlebih dahulu.';
        return;
      }
      btn.disabled = true;
      try {
        await call('laporan_simpan', {
          tahun,
          sumber,
          versi,
          permintaan,
          terbit: false,
          data: { hanyaPenerimaan: true, penerimaan },
        });
        await baca();
      } catch (err) {
        msg.textContent = err.message;
        btn.disabled = false;
      }
    };
  }
  y.onchange = s.onchange = () => baca().catch((e) => (status.textContent = e.message));
  await baca();
}
