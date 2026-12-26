import { validasiVisiMisi } from './visi-misi.mjs';
const bawaan = {
  "visi": "Terwujudnya Murid SDN 05 Tekarang yang Beriman, Berkarakter, Cerdas, Kreatif, dan Peduli Lingkungan melalui Pembelajaran Mendalam (Deep Learning).",
  "misi": [
    "Menanamkan keimanan, ketakwaan, dan akhlak mulia dalam kehidupan sehari-hari di lingkungan sekolah.",
    "Membentuk karakter peserta didik yang disiplin, jujur, santun, dan bertanggung jawab.",
    "Menyelenggarakan Pembelajaran Mendalam (Deep Learning) yang aktif, kontekstual, dan menyenangkan.",
    "Mengembangkan kreativitas, bakat, dan minat siswa melalui kegiatan intrakurikuler maupun ekstrakurikuler.",
    "Mewujudkan budaya sekolah yang bersih, sehat, hijau, dan peduli terhadap kelestarian lingkungan."
  ]
};
export async function renderVisiMisi({ area, status, edit, call, el, field }) {
  const r = await call('visi_misi_baca');
  let versi = r.versi;
  const data = r.data || bawaan;
  const labelVersi = () => {
    status.textContent = versi ? 'Versi ' + versi + (r.terbit ? ' · Terbit' : ' · Draf') : 'Naskah awal sekolah · Belum disimpan dalam sistem';
  };
  labelVersi();
  const tampil = (parent, x) => {
    parent.replaceChildren();
    el(parent, 'h2', 'Visi');
    el(parent, 'p', x.visi);
    el(parent, 'h2', 'Misi');
    const list = el(parent, 'ol');
    for (const item of x.misi) el(list, 'li', item);
  };
  if (!edit) { tampil(el(area, 'article'), data); return; }
  const f = el(area, 'form');
  const visi = field(f, 'Visi sekolah', 'visi', 'textarea', data.visi);
  visi.required = true;
  visi.maxLength = 2000;
  const misi = field(f, 'Misi sekolah (satu butir setiap baris)', 'misi', 'textarea', data.misi.join('\n'));
  misi.required = true;
  const preview = el(area, 'article');
  tampil(preview, data);
  const konfirmasi = field(f, 'Saya telah memeriksa pratinjau naskah resmi', 'konfirmasi', 'checkbox');
  const draf = el(f, 'button', 'Simpan draf', { type: 'button' });
  const terbit = el(f, 'button', 'Terbitkan ke website', { type: 'button' });
  const msg = el(f, 'p', '', { role: 'alert' });
  let retry;
  function nilai() { return validasiVisiMisi({ visi: visi.value, misi: misi.value.split(/\r?\n/).filter(x => x.trim()) }); }
  function pratinjau() {
    konfirmasi.checked = false;
    try { tampil(preview, nilai()); msg.textContent = ''; }
    catch (e) { preview.replaceChildren(); msg.textContent = e.message; }
  }
  visi.oninput = misi.oninput = pratinjau;
  f.onsubmit = e => e.preventDefault();
  async function simpan(publik) {
    if (!konfirmasi.checked) { msg.textContent = 'Periksa dan konfirmasi pratinjau terlebih dahulu.'; return; }
    try {
      const data = nilai();
      const key = JSON.stringify([versi, publik, data]);
      if (retry?.key !== key) retry = { key, permintaan: crypto.randomUUID() };
      draf.disabled = terbit.disabled = visi.disabled = misi.disabled = konfirmasi.disabled = true;
      const saved = await call('visi_misi_simpan', { versi, data, terbit: publik, konfirmasi: true, permintaan: retry.permintaan });
      versi = saved.versi;
      r.terbit = saved.terbit;
      retry = null;
      labelVersi();
      konfirmasi.checked = false;
      msg.textContent = publik ? 'Visi dan misi diterbitkan. Cache portal dapat diperbarui dalam 5 menit.' : 'Draf tersimpan. Publikasi sebelumnya tetap berlaku.';
    } catch (e) { msg.textContent = e.message + ' Isian tetap tersedia.'; }
    finally { draf.disabled = terbit.disabled = visi.disabled = misi.disabled = konfirmasi.disabled = false; }
  }
  draf.onclick = () => simpan(false);
  terbit.onclick = () => simpan(true);
}
