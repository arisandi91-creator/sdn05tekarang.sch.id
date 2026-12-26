import { matriks } from './xlsx.mjs';
import { imporRapor } from './impor-rapor.mjs';
export const menu = { rapor: 'Rapor Pendidikan' };
export async function render({ area, status, edit, call, el, field, ulang }) {
  const y = field(area, 'Tahun rapor', 'tahun', 'number', new Date().getFullYear());
  const box = el(area, 'section');
  function tampil(r, parent) {
    for (const x of r.indikator)
      el(
        parent,
        'p',
        x.nama + ' — ' + (x.sekarang.nilai ?? 'Belum tersedia') + (x.sekarang.satuan === 'persen' ? '%' : ''),
      );
    if (r.belumTersedia.length) el(parent, 'p', 'Belum tersedia — ' + r.belumTersedia.join(', '));
  }
  let seq = 0;
  async function baca() {
    const id = ++seq;
    box.replaceChildren();
    const tahun = Number(y.value);
    const { versi, ringkasan } = await call('laporan_baca', { tahun });
    if (id !== seq) return;
    status.textContent = versi ? 'Versi tersimpan ' + versi : 'Belum ada laporan.';
    if (ringkasan) tampil(ringkasan, box);
    if (!edit) return;
    const f = el(box, 'form');
    const file = field(f, 'Rapor Pendidikan XLSX', 'file', 'file');
    file.accept = '.xlsx';
    const preview = el(
      f,
      'article',
      'Pilih file untuk meninjau enam indikator utama. File tetap di perangkat.',
    );
    const konfirmasi = field(f, 'Saya telah memeriksa identitas dan tahun rapor', 'konfirmasi', 'checkbox');
    const terbit = field(f, 'Terbitkan ringkasan di portal', 'terbit', 'checkbox');
    const btn = el(f, 'button', 'Simpan', { disabled: true });
    const msg = el(f, 'p', '', { role: 'alert' });
    let baris,
      permintaan,
      read = 0;
    file.onchange = async () => {
      const ticket = ++read;
      btn.disabled = true;
      konfirmasi.checked = terbit.checked = false;
      preview.replaceChildren();
      try {
        const rows = await matriks(file.files[0]);
        if (ticket !== read) return;
        const r = imporRapor(
          { '2. LAPORAN RAPOR': rows },
          { tahun, namaSekolah: 'SDN 05 Tekarang', konfirmasiIdentitas: true },
        );
        el(preview, 'strong', rows[0][0]);
        tampil(r, preview);
        baris = rows;
        permintaan = crypto.randomUUID();
        btn.disabled = false;
      } catch (err) {
        preview.textContent = err.message;
      }
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!konfirmasi.checked || !baris || btn.disabled) {
        msg.textContent = 'Periksa identitas, tahun dan pratinjau.';
        return;
      }
      btn.disabled = true;
      try {
        await call('laporan_simpan', {
          tahun,
          versi,
          permintaan,
          terbit: terbit.checked,
          data: { baris, konfirmasi: true },
        });
        await baca();
      } catch (err) {
        msg.textContent = err.message;
        btn.disabled = false;
      }
    };
  }
  y.onchange = () => baca().catch((e) => (status.textContent = e.message));
  await baca();
}
