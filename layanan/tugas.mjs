export const menu = {
  buku_tamu: 'Buku Tamu Umum',
  btk: 'Buku Tamu Kedinasan',
  btkp: 'Buku Tamu Kepala Sekolah',
  pengaduan: 'Pengaduan',
  survei: 'Rekap SKM',
  skm: 'IKM per Semester',
};
export function render({ f, field, row, tabel }) {
  return tabel === 'pengaduan'
    ? [
        field(f, 'Status', 'status', ['Diterima', 'Diproses', 'Selesai'], row.status),
        field(f, 'Tanggapan', 'tanggapan', 'textarea', row.tanggapan),
      ]
    : [field(f, 'Keterangan', 'keterangan', 'textarea', row.keterangan)];
}
