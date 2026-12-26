import { halaman, rkasPdf, rincianPdf } from './ekstrak.mjs';
import { rekapBelanja } from './validasi-rincian-belanja.mjs';
export function impor({ box, el, field, sumber, tahun, versi, r, call, baca }) {
  const f = el(box, 'form');
  el(
    f,
    'p',
    'Di ARKAS, pilih Kertas Kerja RKAS per Tahap I dan II. Pilih PDF utuh dengan nomor halaman serta jumlah tercetak. Sertakan semua bulan yang sudah dilaporkan, termasuk bulan nihil. BKU opsional untuk pemeriksaan internal.',
  );
  const rkas = field(f, 'RKAS per Tahap (PDF)', 'rkas', 'file');
  const bulanan = field(f, 'Buku Pembantu Rincian Objek Belanja bulanan (PDF)', 'bulanan', 'file');
  rkas.accept = bulanan.accept = '.pdf';
  bulanan.multiple = true;
  const cek = el(f, 'button', 'Periksa dokumen', { type: 'button' });
  const pesan = el(f, 'div', '', { role: 'status' });
  const konfirmasi = field(
    f,
    'Saya memeriksa pagu, sumber dana, periode, dan cakupan.',
    'konfirmasi',
    'checkbox',
  );
  const terbit = field(f, 'Terbitkan ringkasan yang diperiksa', 'terbit', 'checkbox');
  const save = el(f, 'button', 'Simpan', { disabled: true });
  let data,
    permintaan,
    seq = 0;
  const reset = () => {
    seq++;
    data = null;
    save.disabled = true;
    konfirmasi.checked = terbit.checked = false;
    pesan.textContent = '';
  };
  rkas.onchange = bulanan.onchange = reset;
  cek.onclick = async () => {
    reset();
    const id = seq;
    cek.disabled = true;
    try {
      if (!bulanan.files.length || bulanan.files.length > 12) throw Error('Pilih 1–12 laporan bulanan.');
      pesan.textContent = 'Membaca PDF di perangkat…';
      const plan = rkasPdf(await halaman(rkas.files[0]), sumber);
      if (plan.tahun !== tahun) throw Error('Tahun RKAS berbeda.');
      const docs = [];
      for (const file of bulanan.files) docs.push(rincianPdf(await halaman(file), sumber));
      if (seq !== id) return;
      const rekap = rekapBelanja(docs, plan);
      if (r?.bulan?.some((x, i) => x.realisasi != null && rekap.bulan[i].realisasi == null))
        throw Error('Bulan yang sudah tersimpan harus disertakan.');
      if (rekap.realisasi > plan.totalBelanja.total) throw Error('Belanja melampaui pagu.');
      data = { rkas: plan, bulanan: docs, penerimaan: r?.penerimaan?.rincian || [] };
      permintaan = crypto.randomUUID();
      pesan.textContent =
        sumber +
        ' · ' +
        tahun +
        ' · Pagu Rp' +
        plan.totalBelanja.total.toLocaleString('id-ID') +
        ' · Realisasi Rp' +
        rekap.realisasi.toLocaleString('id-ID');
      for (const x of rekap.bulan)
        el(
          pesan,
          'div',
          'Bulan ' +
            x.bulan +
            ' — ' +
            (x.realisasi == null ? 'Belum tersedia' : 'Rp' + x.realisasi.toLocaleString('id-ID')),
        );
      save.disabled = false;
    } catch (err) {
      pesan.textContent = err.message;
    } finally {
      cek.disabled = false;
    }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!data || save.disabled || !konfirmasi.checked) {
      alert('Periksa dan konfirmasi laporan terlebih dahulu.');
      return;
    }
    save.disabled = true;
    try {
      await call('laporan_simpan', { tahun, sumber, versi, permintaan, data, terbit: terbit.checked });
      await baca();
    } catch (err) {
      save.disabled = false;
      alert(err.message);
    }
  };
}
