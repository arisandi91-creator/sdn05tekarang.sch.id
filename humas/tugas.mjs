export const menu = {
  ringkasan: 'Ringkasan',
  berita: 'Berita',
  dokumentasi: 'Dokumentasi',
  pengumuman: 'Pengumuman',
  kalender: 'Kalender',
  slider: 'Tayangan Foto',
};
export function render({ f, field, row, tabel }) {
  const kolom = {
    berita: 'judul isi kategori penulis tanggal status foto',
    pengumuman: 'judul isi tanggal batas sifat status',
    kalender: 'judul tanggal_mulai tanggal_selesai kategori keterangan',
    slider: 'judul urutan aktif foto',
  };
  const tipe = {
    isi: 'textarea',
    keterangan: 'textarea',
    tanggal: tabel === 'berita' ? 'text' : 'date',
    tanggal_mulai: 'date',
    tanggal_selesai: 'date',
    batas: 'date',
    urutan: 'number',
    aktif: 'checkbox',
    foto: 'file',
    status: ['Draf', 'Terbit', 'Selesai'],
    sifat: ['Biasa', 'Penting', 'Segera'],
  };
  return kolom[tabel]
    .split(' ')
    .map((k) =>
      field(
        f,
        k[0].toUpperCase() + k.slice(1).replaceAll('_', ' '),
        k,
        tipe[k],
        row[k] ?? { urutan: 1, status: 'Draf', sifat: 'Biasa' }[k],
      ),
    );
}
