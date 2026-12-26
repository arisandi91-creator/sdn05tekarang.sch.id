import { audit } from './kendali.mjs';
export async function catatAgenda(db, actor, p, { tahunIni, tgl, kini, unggah, cfg, sha }) {
  const masuk = p.action === 'es_masuk';
  const tahun = String(masuk ? tahunIni : p.tahun || tahunIni);
  if (!/^\d{4}$/.test(tahun)) throw Error('Tahun agenda tidak valid.');
  const tabel = masuk ? 'agenda_surat_masuk' : 'arsip_digital',
    kolom = masuk ? 'No_Agenda' : 'Kode_Arsip';
  const permintaan = p.permintaan ?? crypto.randomUUID();
  if (typeof permintaan !== 'string' || !/^[-a-f0-9]{36}$/.test(permintaan))
    throw Error('Periksa kode permintaan.');
  const { pin, ...muatan } = p;
  const sidik = await sha(
    JSON.stringify([
      actor.jenis,
      actor.id,
      Object.keys(muatan)
        .sort()
        .map((k) => [k, muatan[k]]),
    ]),
  );
  const hasil = async () => {
    const x = await db
      .prepare('SELECT sidik,id FROM agenda_permintaan WHERE permintaan=?')
      .bind(permintaan)
      .first();
    if (!x) return null;
    if (x.sidik !== sidik) throw Error('Permintaan telah digunakan. Periksa agenda.');
    const r = await db
      .prepare('SELECT * FROM ' + tabel + ' WHERE id=?')
      .bind(x.id)
      .first();
    if (!r) throw Error('Dokumen sudah dihapus.');
    return masuk
      ? { sukses: true, noAgenda: r.No_Agenda, linkFile: r.Link_File_Arsip }
      : { sukses: true, kodeArsip: r.Kode_Arsip, linkFile: r.Link_File };
  };
  const sebelum = await hasil();
  if (sebelum) return sebelum;
  const id = (masuk ? 'sm-' : 'ar-') + crypto.randomUUID();
  const { maks, jumlah } = await db
    .prepare(
      'SELECT max(CAST(substr(' +
        kolom +
        ',' +
        (masuk ? 4 : 10) +
        ') AS INTEGER)) maks,count(*) jumlah FROM ' +
        tabel,
    )
    .first();
  const n = String(Math.max(maks || 0, jumlah) + 1).padStart(3, '0');
  const nomor = masuk ? 'SM-' + n + '/' + tahun : 'ARS-' + tahun + '-' + n;
  const link =
    (await unggah(masuk ? cfg.ID_FOLDER_SURAT_MASUK : cfg.ID_FOLDER_ARSIP_DIGITAL, masuk ? n : nomor)) || '-';
  const data = masuk
    ? {
        id,
        No_Agenda: nomor,
        Tanggal_Diterima: tgl(p.tanggalDiterima),
        Nomor_Surat_Asal: p.nomorSuratAsal || '-',
        Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
        Instansi_Pengirim: p.instansiPengirim || '-',
        Perihal: p.perihal || '-',
        Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
        Status_Tindak_Lanjut: p.statusTindakLanjut,
        Link_File_Arsip: link,
        Timestamp: kini,
      }
    : {
        id,
        Kode_Arsip: nomor,
        Tahun: tahun,
        Kategori: p.kategori,
        Judul_Dokumen: p.judulDokumen || '-',
        Keterangan:
          [
            p.nomorDokumen && 'No: ' + p.nomorDokumen,
            p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen),
            p.keterangan,
          ]
            .filter(Boolean)
            .join(' · ') || '-',
        Link_File: link,
        Waktu_Input: kini,
      };
  const cols = Object.keys(data);
  const [r] = await db.batch([
    db
      .prepare(
        `INSERT INTO ${tabel} (${cols.join(',')}) SELECT ${cols.map(() => '?').join(',')} WHERE NOT EXISTS(SELECT 1 FROM ${tabel} WHERE ${kolom}=?) AND NOT EXISTS(SELECT 1 FROM agenda_permintaan WHERE permintaan=?)`,
      )
      .bind(...Object.values(data).map((v) => String(v ?? '')), nomor, permintaan),
    db.prepare('INSERT INTO agenda_permintaan SELECT ?,?,? WHERE changes()=1').bind(permintaan, sidik, id),
    audit(db, actor, 'esurat', p.action, id, 'berhasil', true),
  ]);
  if (!r.meta.changes)
    return (
      (await hasil()) || {
        ok: false,
        kode: 'KONFLIK_VERSI',
        error: 'Nomor sudah dipakai. Periksa agenda sebelum mencoba kembali.',
      }
    );
  return masuk
    ? { sukses: true, noAgenda: nomor, linkFile: link }
    : { sukses: true, kodeArsip: nomor, linkFile: link };
}
