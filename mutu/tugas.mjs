import { riwayat } from './riwayat.mjs';
import { matriks, internal } from './xlsx.mjs';
import { imporRapor } from './impor-rapor.mjs';
import { renderVisiMisi } from './form-visi-misi.mjs';
export const menu = { rapor: 'Rapor Pendidikan', visi_misi: 'Visi dan Misi' };
export async function render({ area, status, edit, call, el, field, ulang, tabel }) {
  if (tabel === 'visi_misi') return renderVisiMisi({ area, status, edit, call, el, field });
  const y = field(area, 'Tahun rapor', 'tahun', 'number', new Date().getFullYear());
  const box = el(area, 'section');
  function tampil(r, parent) {
    const angka = (x) => (x.nilai == null ? 'Belum tersedia' : x.nilai + (x.satuan === 'persen' ? '%' : ''));
    for (const x of r.indikator) {
      el(parent, 'p', x.nama + ' — ' + angka(x.sekarang) + ' · Sebelumnya ' + angka(x.sebelumnya));
      if (x.capaian) el(parent, 'div', x.capaian);
      if (x.perubahan) el(parent, 'div', 'Keterangan perubahan dari sumber — ' + x.perubahan);
    }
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
    riwayat({ box, el, call, edit, versi, baca, tahun });
    if (ringkasan) tampil(ringkasan, box);
    if (!edit) return;
    const f = el(box, 'form');
    const file = field(f, 'Rapor Pendidikan XLSX', 'file', 'file');
    file.accept = '.xlsx';
    const preview = el(
      f,
      'article',
      'Pilih berkas untuk meninjau enam indikator utama. Berkas tetap di perangkat.',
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
        const { rows, metadata } = await matriks(file.files[0]);
        if (ticket !== read) return;
        const r = imporRapor(
          { '2. LAPORAN RAPOR': rows },
          { tahun, namaSekolah: 'SDN 05 Tekarang', konfirmasiIdentitas: true },
        );
        el(preview, 'strong', rows[0][0]);
        el(
          preview,
          'div',
          metadata.npsn.length ? 'NPSN sesuai' : 'NPSN tidak tercantum. Konfirmasi identitas sekolah.',
        );
        if (metadata.pembaruan) el(preview, 'div', metadata.pembaruan);
        tampil(r, preview);
        const local = el(preview, 'details');
        el(local, 'summary', 'Rekomendasi dan lembar kerja internal');
        el(local, 'p', 'Ditampilkan di perangkat ini. Baris contoh dilewati.');
        const sheet = field(local, 'Sheet', 'sheet', internal, internal[1]);
        const load = el(local, 'button', 'Baca lembar kerja', { type: 'button' });
        const result = el(local, 'div');
        load.onclick = async () => {
          load.disabled = true;
          result.textContent = 'Membaca…';
          const judul = sheet.value;
          try {
            const { rows } = await matriks(file.files[0], judul);
            result.replaceChildren();
            const cari = field(result, 'Cari pada lembar kerja', 'cari', 'search');
            const list = el(result, 'div');
            const update = () => {
              const q = cari.value.toLowerCase();
              const filtered = rows
                .map((r) => r.filter(Boolean).join(' · '))
                .filter((t) => t.toLowerCase().includes(q));
              list.replaceChildren();
              el(list, 'strong', judul + ' · ' + filtered.length + ' baris, maksimum 100 baris ditampilkan');
              for (const text of filtered.slice(0, 100)) el(list, 'p', text);
            };
            cari.oninput = update;
            update();
          } catch (err) {
            result.textContent = err.message;
          } finally {
            load.disabled = false;
          }
        };

        // Kirim hanya judul, enam label header dan skor untuk validasi ulang server.
        baris = rows.map((row, i) =>
          i < 6
            ? row
            : i === 6
              ? [row[0], row[1], row[2], row[3], '', row[5], row[6]]
              : [row[0], '', '', row[3], '', '', row[6]],
        );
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
