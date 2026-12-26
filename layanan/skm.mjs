// Fungsi murni bersama untuk pratinjau dan validasi ulang di Worker.
export function wajib(ok, pesan = 'Format data tidak didukung.') {
  if (!ok) throw new Error(pesan);
}
export const npsn = '30100630';
export const standar = [
  ['Legalisasi ijazah', 'Hari kerja 07.30–15.30 WIB (jam pelayanan)'],
  ['Surat keterangan', 'Hari kerja 07.30–15.30 WIB (jam pelayanan)'],
  ['Dapodik', '1 × 24 jam'],
  ['Mutasi siswa', '30 menit'],
  ['Pengambilan rapor', '60 menit'],
];
export const usulan = [
  'SPMB',
  'Informasi dan konsultasi pendidikan',
  'Penggantian dokumen sesuai kewenangan',
  'Administrasi PIP (tanpa jaminan bantuan)',
  'Pengaduan, kritik dan saran',
];
export const unsur = [
  [
    'Persyaratan',
    'Seberapa sesuai persyaratan dengan layanan?',
    'Tidak sesuai|Kurang sesuai|Sesuai|Sangat sesuai',
  ],
  ['Prosedur', 'Seberapa mudah prosedurnya?', 'Tidak mudah|Kurang mudah|Mudah|Sangat mudah'],
  ['Waktu penyelesaian', 'Seberapa cepat layanan selesai?', 'Tidak cepat|Kurang cepat|Cepat|Sangat cepat'],
  ['Biaya/tarif', 'Bagaimana biaya layanan?', 'Sangat mahal|Cukup mahal|Murah|Gratis'],
  [
    'Produk layanan',
    'Apakah hasil sesuai standar layanan?',
    'Tidak sesuai|Kurang sesuai|Sesuai|Sangat sesuai',
  ],
  ['Kompetensi', 'Seberapa kompeten petugas?', 'Tidak kompeten|Kurang kompeten|Kompeten|Sangat kompeten'],
  [
    'Perilaku',
    'Bagaimana kesopanan dan keramahan petugas?',
    'Tidak sopan|Kurang sopan|Sopan dan ramah|Sangat sopan dan ramah',
  ],
  [
    'Pengaduan',
    'Bagaimana penanganan pengaduan dan masukan?',
    'Tidak ada|Ada tetapi tidak berfungsi|Kurang maksimal|Dikelola dengan baik',
  ],
  ['Sarana dan prasarana', 'Bagaimana kualitas sarana dan prasarana?', 'Buruk|Cukup|Baik|Sangat baik'],
];
export function validNilai(x) {
  return Array.isArray(x) && x.length === 9 && x.every((v) => Number.isInteger(v) && v >= 1 && v <= 4);
}
export function mutuIKM(n) {
  return n >= 88.31 ? 'A' : n >= 76.61 ? 'B' : n >= 65 ? 'C' : 'D';
}
export function ikm(rows) {
  if (!rows.length) return null;
  const distribusi = unsur.map(() => [0, 0, 0, 0]);
  let total = 0;
  for (const { nilai } of rows) {
    wajib(validNilai(nilai), 'Jawaban tidak lengkap.');
    nilai.forEach((v, i) => {
      distribusi[i][v - 1]++;
      total += v;
    });
  }
  const jumlah = rows.length;
  const rata = distribusi.map(
    (xs) => Math.round((xs.reduce((a, v, i) => a + v * (i + 1), 0) * 100) / jumlah) / 100,
  );
  const indeks = Math.round((total * 2500) / (jumlah * 9)) / 100;
  return {
    jumlah,
    rata,
    distribusi,
    indeks,
    mutu: mutuIKM(indeks),
    prioritas: rata.indexOf(Math.min(...rata)),
  };
}
export function periodeWIB(ms) {
  const d = new Date(ms + 7 * 3600000);
  return d.getUTCFullYear() + '-S' + (d.getUTCMonth() < 6 ? 1 : 2);
}
export async function panelIKM({ area, status, edit, call, el, field }) {
  const now = periodeWIB(Date.now());
  const y = field(area, 'Tahun', 'tahun', 'number', now.slice(0, 4));
  const s = field(area, 'Periode', 'periode', ['S1', 'S2', 'Tahunan'], now.slice(-2));
  const box = el(area, 'article');
  let seq = 0;
  async function baca() {
    const id = ++seq;
    box.replaceChildren();
    const periode = y.value + (s.value === 'Tahunan' ? '' : '-' + s.value);
    const { hasil, layak, layanan } = await call('skm_rekap', { periode });
    if (id !== seq) return;
    status.textContent = hasil
      ? hasil.jumlah + ' respons · IKM ' + hasil.indeks + ' · Mutu ' + hasil.mutu
      : 'Belum ada respons.';
    if (!hasil) return;
    el(box, 'strong', 'Prioritas evaluasi — ' + unsur[hasil.prioritas][0]);
    hasil.rata.forEach((v, i) =>
      el(box, 'p', unsur[i][0] + ' · ' + v + ' · Jumlah jawaban 1–4 — ' + hasil.distribusi[i].join(', ')),
    );
    for (const x of layanan)
      el(
        box,
        'p',
        x.nama + ' — ' + (x.hasil ? x.hasil.jumlah + ' respons · IKM ' + x.hasil.indeks : 'Belum tersedia'),
      );
    if (edit && layak) {
      const btn = el(box, 'button', 'Terbitkan agregat semester');
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          await call('skm_terbit', { periode });
          btn.textContent = 'Sudah terbit';
        } catch (err) {
          status.textContent = err.message;
          btn.disabled = false;
        }
      };
    }
  }
  y.onchange = s.onchange = () => baca().catch((err) => (status.textContent = err.message));
  await baca();
}
