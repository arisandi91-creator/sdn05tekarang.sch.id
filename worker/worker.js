const K = {
  buku_tamu: 'nama nip jabatan asal permasalahan saran tanda_tangan keterangan',
  btk: 'nama nip jabatan asal maksud temuan tindak_lanjut tanda_tangan keterangan',
  btkp: 'nama nip jabatan asal maksud temuan tindak_lanjut tanda_tangan keterangan',
  pengaduan: 'tiket kategori nama kontak isi anonim status tanggapan updated_at',
  survei: 'triwulan tahun jenis_kelamin pendidikan pekerjaan jenis_layanan u1 u2 u3 u4 u5 u6 u7 u8 u9 saran',
  berita: 'tanggal judul kategori ringkasan isi gambar penulis status',
  pengumuman: 'judul isi tanggal status sifat',
  kalender: 'judul tanggal_mulai tanggal_selesai kategori keterangan'
};
const NAMA = { es_pegawai: 'master_pegawai', es_kamus: 'kamus_kode', es_atur: 'pengaturan_sistem', es_keluar: 'agenda_surat_keluar', es_masuk: 'agenda_surat_masuk', es_arsip: 'arsip_digital' };
const KOLOM_ES = {
  es_pegawai: 'ID_PTK Nama_Lengkap NIP_NUPTK Pangkat_Golongan Jabatan Status_Aktif',
  es_kamus: 'Kode_Jenis Nama_Jenis_Surat Kode_Klasifikasi Kategori_Form ID_Template_Docs Keterangan_Aturan Aktif',
  es_atur: 'Key Value',
  es_keluar: 'No_Urut Nomor_Surat Kode_Klasifikasi Tanggal_Surat Jenis_Surat Tujuan_Penerima Perihal Penandatangan Link_PDF Link_Docs Status_Kode Timestamp cek',
  es_masuk: 'No_Agenda Tanggal_Diterima Nomor_Surat_Asal Tanggal_Surat_Asal Instansi_Pengirim Perihal Disposisi Status_Tindak_Lanjut Link_File_Arsip Timestamp',
  es_arsip: 'Kode_Arsip Tahun Kategori Judul_Dokumen Keterangan Link_File Waktu_Input'
};
const tabelD1 = t => NAMA[t] || t;
const kolomD1 = t => ['id', ...(KOLOM_ES[t] || 'created_at ' + K[t]).split(' ')];
const sisipBaris = (t, r, akhiran = '') => {
  const k = kolomD1(t);
  return db.prepare(`INSERT ${akhiran === 'abaikan' ? 'OR IGNORE ' : ''}INTO "${tabelD1(t)}" (${k.map(x => `"${x}"`)}) VALUES (${k.map(() => '?')})${akhiran === 'timpa' ? ' ON CONFLICT (id) DO UPDATE SET ' + k.slice(1).map(x => `"${x}" = excluded."${x}"`) : ''}`)
    .bind(...k.map(x => String(r[x] ?? '')));
};
const hapusBaris = (t, id) => run(`DELETE FROM "${tabelD1(t)}" WHERE id = ?`, id);
// membuat tabel terpisah dan memindahkan isi tabel "data" lama satu kali
async function siapkan() {
  const semuaTabel = [...Object.keys(K), ...Object.keys(KOLOM_ES)];
  await db.batch([
    ...semuaTabel.map(t => `CREATE TABLE IF NOT EXISTS "${tabelD1(t)}" (urut INTEGER PRIMARY KEY, id TEXT UNIQUE, ${kolomD1(t).slice(1).map(x => `"${x}" TEXT`)})`),
    'CREATE TABLE IF NOT EXISTS gambar (id TEXT PRIMARY KEY, isi TEXT)',
    'CREATE TABLE IF NOT EXISTS setelan (k TEXT PRIMARY KEY, v TEXT)',
    'CREATE TABLE IF NOT EXISTS link (id INTEGER PRIMARY KEY, nama TEXT, url TEXT)',
    `CREATE VIEW IF NOT EXISTS rekap_skm AS SELECT tahun, triwulan, COUNT(*) AS responden, ROUND((${[1,2,3,4,5,6,7,8,9].map(i => `AVG(u${i})`).join('+')})/9*25, 2) AS ikm FROM survei GROUP BY tahun, triwulan`
  ].map(q => db.prepare(q)));
  // kolom baru untuk tabel yang sudah terlanjur dibuat
  await run('ALTER TABLE pengumuman ADD COLUMN sifat TEXT').catch(() => {});
  if (!(await semua("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'data'")).length) return;
  const lama = await semua('SELECT tabel, id, isi FROM data ORDER BY urut');
  await db.batch([
    ...lama.filter(x => semuaTabel.includes(x.tabel)).map(x => sisipBaris(x.tabel, { ...JSON.parse(x.isi), id: x.id }, 'abaikan')),
    db.prepare('ALTER TABLE data RENAME TO data_cadangan')
  ]);
}
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
const out = (d, status = 200) => Response.json(d, { status, headers: H });
const gagal = e => ({ ok: false, error: e });
const waktu = () => new Date(Date.now() + 7 * 36e5).toISOString().replace(/^(\d+)-(\d+)-(\d+)T([\d:]+).*/, '$3/$2/$1 $4 WIB');
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

let db, env;
const run = (s, ...a) => db.prepare(s).bind(...a).run();
const semua = async (s, ...a) => (await db.prepare(s).bind(...a).all()).results;
const setelan = async k => (await semua('SELECT v FROM setelan WHERE k = ?', k))[0]?.v;
const simpanSetelan = (k, v) => run('INSERT OR REPLACE INTO setelan VALUES (?, ?)', k, v);
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
async function hashSandi(pw, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return 'pbkdf2
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  if (!h) return pw === env.ADMIN_KEY;
  if (h.startsWith('pbkdf2
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await hashSandi(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (q.action === 'turnstile_config') return out({ ok: true, sitekey: e.TURNSTILE_SITEKEY || '' });
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (a === 'admin_login') {
          if (!e.TURNSTILE_SECRET || typeof b.turnstile !== 'string' || !b.turnstile) return out(gagal('Verifikasi keamanan diperlukan.'));
          const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: b.turnstile, remoteip: req.headers.get('CF-Connecting-IP') || '' })
          });
          const check = await verification.json();
          if (!check.success || check.hostname !== 'sdn05tekarang.sch.id' || check.action !== 'admin_login') return out(gagal('Verifikasi keamanan gagal.'));
          if (!await cekSandi(b.password)) return out(gagal('Kunci akses salah.'));
          return out({ ok: true });
        }
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + salt + '
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + hex(new Uint8Array(bits));
}
async function cekSandi(pw) {
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
)) return h === await hashSandi(pw, h.split('
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + salt + '
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + hex(new Uint8Array(bits));
}
async function cekSandi(pw) {
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
)[1]);
  return h === await sha(pw);
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + salt + '
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
 + hex(new Uint8Array(bits));
}
async function cekSandi(pw) {
  if (typeof pw !== 'string' || !pw) return false;
  const h = await setelan('pw');
  return h ? h === await sha(pw) : pw === env.ADMIN_KEY;
}
const baris = async t => (await semua(`SELECT * FROM "${tabelD1(t)}" ORDER BY urut DESC`)).map(({ urut, ...r }) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));
const ambil = async (t, id) => (await baris(t)).find(r => r.id === id);
const tulis = (t, r) => sisipBaris(t, r, 'timpa').run();
const saring = (t, d) => Object.fromEntries(K[t].split(' ').map(k => [k, String(d[k] ?? '')]));
async function gambar(v, asal) {
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(v)) return v.startsWith('https://') ? v : '';
  if (v.length > 900000) throw Error('Ukuran foto terlalu besar.');
  const id = crypto.randomUUID();
  await run('INSERT INTO gambar VALUES (?, ?)', id, v);
  return asal + '/?gambar=' + id;
}
async function email(to, tiket, status, tanggapan) {
  if (!env.EMAIL_URL || !String(to).includes('@')) return false;
  const isi = `Pengaduan ${tiket}\nStatus: ${status}\n${tanggapan}\n\nPantau di https://sdn05tekarang.sch.id/lacak.html`;
  try {
    const r = await fetch(env.EMAIL_URL, { method: 'POST', body: JSON.stringify({ kunci: env.EMAIL_KEY, to, subjek: '[SDN 05 Tekarang] ' + tiket, isi }) });
    return (await r.json()).ok;
  } catch { return false; }
}

async function aksi(b, asal) {
  const a = b.action || 'simpan';
  if (a === 'simpan') {
    const t = b.tabel;
    if (!K[t] || t === 'berita' || t === 'kalender' || t === 'pengumuman') return gagal('Tabel layanan tidak valid.');
    const d = saring(t, b.data || {});
    if (d.tanda_tangan !== undefined) d.tanda_tangan = await gambar(d.tanda_tangan, asal);
    if (JSON.stringify(d).length > 20000) return gagal('Isian terlalu panjang.');
    const w = waktu();
    if (t === 'survei') {
      d.tahun = w.slice(6, 10);
      d.triwulan = 'Triwulan ' + ['I', 'II', 'III', 'IV'][Math.floor((w.slice(3, 5) - 1) / 3)];
    }
    if (t === 'pengaduan') {
      d.tiket = 'ADU-' + w.slice(6, 10) + w.slice(3, 5) + w.slice(0, 2) + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      const anonim = ['1', 'true'].includes(d.anonim);
      Object.assign(d, { anonim: anonim ? 'Ya' : 'Tidak', status: 'Diterima', tanggapan: '', updated_at: w });
      if (anonim) d.nama = 'Anonim';
    }
    const r = { id: crypto.randomUUID(), created_at: w, ...d };
    await tulis(t, r);
    if (t === 'pengaduan') await email(r.kontak, r.tiket, r.status, '');
    return { ok: true, id: r.id, tiket: r.tiket || '' };
  }
  if (a === 'lacak') {
    const kode = String(b.tiket || '').trim().toUpperCase();
    const r = kode && (await baris('pengaduan')).find(x => x.tiket.toUpperCase() === kode);
    if (!r) return gagal('Nomor tiket tidak ditemukan.');
    return { ok: true, data: { tiket: r.tiket, tanggal: r.created_at, kategori: r.kategori, status: r.status, tanggapan: r.tanggapan, updated_at: r.updated_at } };
  }
  const koreksi = Number(await setelan('hijriah') || 0);
  const urutTanggal = l => l.sort((x, y) => x.tanggal_mulai.localeCompare(y.tanggal_mulai));
  if (a === 'berita_list') {
    const l = (await baris('berita')).filter(r => (r.status || 'Terbit').toLowerCase() === 'terbit');
    return { ok: true, data: Number(b.limit) > 0 ? l.slice(0, Number(b.limit)) : l };
  }
  if (a === 'pengumuman_list') return { ok: true, data: (await baris('pengumuman')).filter(r => r.status !== 'Draf') };
  if (a === 'kalender_list') return { ok: true, data: urutTanggal(await baris('kalender')), koreksi_hijriah: koreksi };

  if (a === 'admin_ganti_password') {
    if (!await cekSandi(b.password_lama)) return gagal('Kata sandi lama tidak sesuai.');
    if (String(b.password_baru || '').length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    await simpanSetelan('pw', await sha(b.password_baru));
    return { ok: true };
  }
  if (!await cekSandi(b.password)) return gagal('Kata sandi admin salah.');

  if (a === 'admin_list') {
    if (!K[b.tabel]) return gagal('Tabel tidak valid.');
    const l = await baris(b.tabel);
    return { ok: true, data: b.tabel === 'kalender' ? urutTanggal(l) : l, koreksi_hijriah: koreksi };
  }
  if (a === 'admin_update') {
    const r = K[b.tabel] && await ambil(b.tabel, b.id);
    if (!r) return gagal('Baris data tidak ditemukan.');
    for (const k of K[b.tabel].split(' ')) if (b.update?.[k] !== undefined) r[k] = String(b.update[k]);
    if (b.tabel === 'pengaduan') r.updated_at = waktu();
    await tulis(b.tabel, r);
    const terkirim = b.tabel === 'pengaduan' && b.kirim_email ? await email(r.kontak, r.tiket, r.status, r.tanggapan) : false;
    return { ok: true, email_terkirim: terkirim };
  }
  if (['admin_simpan_berita', 'admin_simpan_kalender', 'admin_simpan_pengumuman'].includes(a)) {
    const t = a.slice(13), d = b.data || {}, lama = d.id && await ambil(t, d.id);
    const r = { id: lama?.id || crypto.randomUUID(), created_at: lama?.created_at || waktu(), ...saring(t, d) };
    if (t === 'berita') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi berita wajib diisi.');
      const teks = r.isi.replace(/\s+/g, ' ').trim();
      r.ringkasan = teks.length > 165 ? teks.slice(0, 162) + '...' : teks;
      r.gambar = await gambar(r.gambar, asal);
      r.status ||= 'Terbit';
      r.sifat ||= 'Biasa';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else if (t === 'pengumuman') {
      if (!r.judul.trim() || !r.isi.trim()) return gagal('Judul dan isi pengumuman wajib diisi.');
      r.status ||= 'Terbit';
      r.tanggal ||= new Date().toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    } else {
      r.tanggal_selesai ||= r.tanggal_mulai;
      if (!r.judul.trim() || !r.tanggal_mulai) return gagal('Nama kegiatan dan tanggal mulai wajib diisi.');
      if (r.tanggal_selesai < r.tanggal_mulai) return gagal('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    await tulis(t, r);
    return { ok: true, id: r.id, mode: lama ? 'edit' : 'baru' };
  }
  if (['admin_hapus_berita', 'admin_hapus_kalender', 'admin_hapus_pengumuman'].includes(a)) {
    const x = await hapusBaris(a.slice(12), String(b.id));
    return x.meta.changes ? { ok: true } : gagal('Data tidak ditemukan.');
  }
  if (a === 'admin_koreksi_hijriah') {
    const n = Math.round(Number(b.koreksi_hijriah));
    if (!(n >= -2 && n <= 2)) return gagal('Koreksi harus antara -2 sampai 2.');
    await simpanSetelan('hijriah', String(n));
    return { ok: true, koreksi_hijriah: n };
  }
  return gagal('Perintah tidak dikenali.');
}

const tgl = v => v ? new Date(v + 'T12:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '-';
const tiga = n => String(n).padStart(3, '0');
const atur = async () => Object.fromEntries((await baris('es_atur')).map(r => [r.Key, r.Value]));
async function gas(body) {
  const r = await (await fetch(env.GAS_URL, { method: 'POST', body: JSON.stringify({ kunci: env.GAS_KEY, ...body }) })).json();
  if (!r.ok) throw Error(r.error || 'Apps Script gagal.');
  return r;
}
// id unik mencegah dua surat mendapat nomor yang sama
const pesan = async (t, id, r) => {
  try { await sisipBaris(t, { ...r, id }).run(); }
  catch { throw Error('Nomor tersebut sudah dipakai. Segarkan lalu coba lagi.'); }
};
const BLN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const angkaTgl = t => { const [d, m, y] = String(t).split(' '); return Number(y) * 10000 + (BLN.indexOf(m) + 1) * 100 + Number(d) || 0; };
const BOLEH = { es_keluar: ['Perihal', 'Tujuan_Penerima'], es_masuk: ['Instansi_Pengirim', 'Perihal', 'Disposisi'], es_arsip: ['Judul_Dokumen', 'Kategori', 'Keterangan'] };
const MASTER = {
  es_kamus: ['Nama_Jenis_Surat', 'Kode_Jenis', 'Kode_Klasifikasi', 'Kategori_Form', 'ID_Template_Docs', 'Keterangan_Aturan', 'Aktif'],
  es_pegawai: ['Nama_Lengkap', 'NIP_NUPTK', 'Pangkat_Golongan', 'Jabatan', 'Status_Aktif'],
  es_atur: ['Value']
};
const urutBaru = (l, tahun) => Math.max(0, ...l.filter(r => r.Nomor_Surat?.endsWith('/' + tahun)).map(r => parseInt(r.No_Urut) || 0)) + 1;

async function esurat(p, a, asal) {
  if (!env.ESURAT_KEY || p.pin !== env.ESURAT_KEY) {
    if (a === 'es_muat') return { sukses: false, terkunci: true, pesan: p.pin ? 'Kunci akses salah.' : 'Masukkan kunci akses sekolah.' };
    throw Error('Sesi terkunci. Masukkan ulang kunci akses.');
  }
  const cfg = await atur();
  const kini = waktu(), tahunIni = Number(cfg.TAHUN_AGENDA) || Number(kini.slice(6, 10));
  if (a === 'es_muat') {
    const keluar = (await baris('es_keluar')).filter(r => r.Link_PDF)
      .sort((x, y) => angkaTgl(y.Tanggal_Surat) - angkaTgl(x.Tanggal_Surat) || y.No_Urut.localeCompare(x.No_Urut, 'id', { numeric: true }));
    const aktif = async (t, k) => (await baris(t)).reverse().filter(r => (r[k] || 'YA').toUpperCase() === 'YA');
    return {
      sukses: true, wajibPin: true, pengaturan: cfg, tahun: tahunIni, kodeUnit: cfg.KODE_UNIT_SURAT,
      nomorUrutBerikutnya: tiga(urutBaru(keluar, tahunIni)),
      pegawai: await aktif('es_pegawai', 'Status_Aktif'), kamus: await aktif('es_kamus', 'Aktif'),
      agendaKeluar: keluar, agendaMasuk: await baris('es_masuk'), arsipDigital: await baris('es_arsip')
    };
  }
  if (a === 'es_surat') {
    const templateId = String(p.templateDocId || '').trim();
    if (!templateId || templateId.startsWith('(')) throw Error('ID template surat ini belum diisi.');
    const tanggal = p.tanggalSurat || new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    const tahun = tanggal.slice(0, 4), tglIndo = tgl(tanggal);
    const urut = String(p.noUrutManual || '').trim() || tiga(urutBaru(await baris('es_keluar'), tahun));
    const kode = p.kodeKlasifikasi || '400.3.5';
    const nomor = `${kode}/${urut}/${cfg.KODE_UNIT_SURAT}/${tahun}`;
    const kepsek = (await baris('es_pegawai')).find(x => /kepala sekolah/i.test(x.Jabatan)) || {};
    const tag = {
      NOMOR_SURAT: nomor, TANGGAL_SURAT: tglIndo, TEMPAT_SURAT: cfg.TEMPAT_SURAT || 'Tekarang',
      NAMA_KEPSEK: cfg.NAMA_KEPSEK || kepsek.Nama_Lengkap || '-', NIP_KEPSEK: cfg.NIP_KEPSEK || kepsek.NIP_NUPTK || '-',
      PANGKAT_KEPSEK: kepsek.Pangkat_Golongan || '-'
    };
    const peta = 'DASAR_SURAT:dasarSurat NAMA_PTK:namaPtk NIP_PTK:nipPtk PANGKAT_GOL:pangkatGol JABATAN_PTK:jabatanPtk KEPERLUAN_TUGAS:keperluanTugas HARI_TANGGAL_KEGIATAN:hariTanggalKegiatan WAKTU_KEGIATAN:waktuKegiatan TEMPAT_KEGIATAN:tempatKegiatan NAMA_SUBJEK:namaSubjek NAMA_SISWA:namaSubjek TTL_SUBJEK:ttlSubjek NIS_NISN:nisNisn KELAS:kelas NAMA_ORTU:namaOrtu ALAMAT_SUBJEK:alamatSubjek TAHUN_PELAJARAN:tahunPelajaran KEPERLUAN_SURAT:keperluanSurat SEKOLAH_TUJUAN:sekolahTujuan ALASAN_PINDAH:alasanPindah SIFAT_SURAT:sifatSurat LAMPIRAN:lampiran PERIHAL_UNDANGAN:perihalUndangan PERIHAL_SURAT:perihalSurat TUJUAN_SURAT:tujuanSurat TEMPAT_TUJUAN:tempatTujuan NAMA_KEGIATAN:namaKegiatan AGENDA_ACARA:agendaAcara PARAGRAF_PEMBUKA:paragrafPembuka PARAGRAF_ISI:paragrafIsi PARAGRAF_PENUTUP:paragrafPenutup';
    for (const x of peta.split(' ')) {
      const [nama, k] = x.split(':');
      tag[nama] = String(p[k] || (nama.startsWith('PARAGRAF') ? '' : '-'));
    }
    const qr = p.modeTte === 'TTE_QR';
    const cek = qr ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : '';
    const url = qr ? 'https://sdn05tekarang.sch.id/cek.html?kode=' + cek : '';
    const id = `sk-${tahun}-${urut}`;
    const r = {
      No_Urut: urut, Nomor_Surat: nomor, Kode_Klasifikasi: kode, Tanggal_Surat: tglIndo, Jenis_Surat: p.namaJenisSurat || '-',
      Tujuan_Penerima: p.tujuanPenerima || '-', Perihal: p.ringkasanPerihal || '-', Penandatangan: tag.NAMA_KEPSEK,
      Status_Kode: `${p.statusKode || 'Baku'} · ${qr ? 'TTE-QR' : 'Tanda Tangan Basah'}`, Timestamp: kini, cek
    };
    await pesan('es_keluar', id, r);
    try {
      const h = await gas({ aksi: 'surat', templateId, folderId: cfg.ID_FOLDER_SURAT_KELUAR, nama: `${urut}_${r.Jenis_Surat}_${r.Perihal}`, tag, url });
      await tulis('es_keluar', { id, ...r, Link_PDF: h.linkPdf, Link_Docs: h.linkDocs });
      return { sukses: true, nomorSurat: nomor, tanggalSurat: tglIndo, modeTte: qr ? 'TTE-QR' : 'BASAH', urlVerifikasi: url, linkDocs: h.linkDocs, linkPdf: h.linkPdf };
    } catch (err) {
      await hapusBaris('es_keluar', id);
      throw err;
    }
  }
  const unggah = async (folderId, awal) => p.fileBase64 ? (await gas({ aksi: 'unggah', folderId, nama: `${awal}_${p.fileName}`, mimeType: p.mimeType, base64: p.fileBase64 })).link : '';
  if (a.startsWith('es_master')) {
    if (a === 'es_master') {
      const d = {};
      for (const t of Object.keys(MASTER)) d[t] = (await baris(t)).reverse();
      return { ok: true, ...d };
    }
    const kolom = MASTER[p.tabel];
    if (!kolom) throw Error('Tabel tidak dikenali.');
    const lama = p.id ? await ambil(p.tabel, p.id) : null;
    if (p.id && !lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_master_hapus') {
      if (p.tabel === 'es_atur') throw Error('Pengaturan sistem tidak bisa dihapus.');
      await hapusBaris(p.tabel, p.id);
      return { ok: true };
    }
    if (p.tabel === 'es_atur' && !lama) throw Error('Pilih pengaturan yang akan diubah.');
    const r = lama || { id: crypto.randomUUID() };
    for (const k of kolom) if (p.data?.[k] !== undefined) r[k] = String(p.data[k]).trim();
    if (p.tabel === 'es_kamus') r.ID_Template_Docs = (r.ID_Template_Docs || '').match(/\/d\/([\w-]+)/)?.[1] || r.ID_Template_Docs || '';
    if (p.tabel !== 'es_atur' && !r[kolom[0]]) throw Error('Nama wajib diisi.');
    await tulis(p.tabel, r);
    return { ok: true, id: r.id };
  }
  if (a === 'es_hapus' || a === 'es_ubah') {
    const lama = BOLEH[p.tabel] && await ambil(p.tabel, p.id);
    if (!lama) throw Error('Data tidak ditemukan. Segarkan halaman.');
    if (a === 'es_hapus') await hapusBaris(p.tabel, p.id);
    else {
      for (const k of BOLEH[p.tabel]) if (p.data?.[k] !== undefined) lama[k] = String(p.data[k]);
      await tulis(p.tabel, lama);
    }
    return { ok: true };
  }
  if (a === 'es_manual') {
    const nama = String(p.penerima || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!p.tanggalSurat || !p.perihal || !nama.length || nama.length > 60) throw Error('Isi tanggal, perihal, dan 1 sampai 60 penerima.');
    const tahun = p.tanggalSurat.slice(0, 4);
    const ada = await baris('es_keluar');
    const sisip = parseInt(p.sisipan) || 0;
    let urut;
    if (sisip) {
      // aturan sekolah: sisipan memakai huruf (002.a)
      if (nama.length > 1) throw Error('Nomor sisipan hanya untuk satu penerima.');
      const huruf = ada.filter(r => r.Nomor_Surat.endsWith('/' + tahun) && parseInt(r.No_Urut) === sisip)
        .map(r => r.No_Urut.split('.')[1] || '').filter(x => /^[a-z]$/.test(x)).sort().pop();
      urut = [tiga(sisip) + '.' + String.fromCharCode(huruf ? huruf.charCodeAt(0) + 1 : 97)];
    } else {
      // aturan sekolah: satu rumpun memakai angka (002.1, 002.2)
      const dasar = tiga(urutBaru(ada, tahun));
      urut = nama.length > 1 ? nama.map((x, i) => dasar + '.' + (i + 1)) : [dasar];
    }
    const kode = String(p.kode || '400.3.5').trim();
    const rows = urut.map((u, i) => ({
      id: `sk-${tahun}-${u}`, No_Urut: u, Nomor_Surat: `${kode}/${u}/${cfg.KODE_UNIT_SURAT}/${tahun}`, Kode_Klasifikasi: kode,
      Tanggal_Surat: tgl(p.tanggalSurat), Jenis_Surat: p.kelompok || 'Surat Manual', Tujuan_Penerima: nama[i], Perihal: p.perihal,
      Penandatangan: cfg.NAMA_KEPSEK || '-', Status_Kode: 'Manual', Link_PDF: '-', Link_Docs: '-', Timestamp: kini, cek: ''
    }));
    try { await db.batch(rows.map(r => sisipBaris('es_keluar', r))); }
    catch { throw Error('Nomor sudah dipakai. Segarkan lalu coba lagi.'); }
    return { ok: true, nomor: rows.map(r => r.Nomor_Surat) };
  }
  if (a === 'es_scan') {
    const r = await ambil('es_keluar', p.id);
    if (!r || !p.fileBase64) throw Error('Pilih surat dan file scan.');
    r.Link_PDF = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, r.No_Urut);
    await tulis('es_keluar', r);
    return { ok: true };
  }
  if (a === 'es_masuk') {
    const n = tiga((await baris('es_masuk')).length + 1), no = `SM-${n}/${tahunIni}`;
    const link = await unggah(cfg.ID_FOLDER_SURAT_MASUK, n) || '-';
    await pesan('es_masuk', 'sm-' + crypto.randomUUID(), {
      No_Agenda: no, Tanggal_Diterima: tgl(p.tanggalDiterima), Nomor_Surat_Asal: p.nomorSuratAsal || '-', Tanggal_Surat_Asal: tgl(p.tanggalSuratAsal),
      Instansi_Pengirim: p.instansiPengirim || '-', Perihal: p.perihal || '-', Disposisi: p.disposisi || 'Menunggu Disposisi Kepala Sekolah',
      Status_Tindak_Lanjut: p.statusTindakLanjut, Link_File_Arsip: link, Timestamp: kini
    });
    return { sukses: true, noAgenda: no, linkFile: link };
  }
  if (a === 'es_arsip') {
    const tahun = String(p.tahun || tahunIni), kode = `ARS-${tahun}-${tiga((await baris('es_arsip')).length + 1)}`;
    const link = await unggah(cfg.ID_FOLDER_ARSIP_DIGITAL, kode) || '-';
    await pesan('es_arsip', 'ar-' + crypto.randomUUID(), {
      Kode_Arsip: kode, Tahun: tahun, Kategori: p.kategori, Judul_Dokumen: p.judulDokumen || '-',
      Keterangan: [p.nomorDokumen && 'No: ' + p.nomorDokumen, p.tanggalDokumen && 'Tgl: ' + tgl(p.tanggalDokumen), p.keterangan].filter(Boolean).join(' · ') || '-',
      Link_File: link, Waktu_Input: kini
    });
    return { sukses: true, kodeArsip: kode, linkFile: link };
  }
  throw Error('Perintah tidak dikenali.');
}

// Publik. Lewat nomor surat (mudah ditebak) nama penerima dan perihal tidak ditampilkan.
async function cekSurat(q) {
  const nomor = String(q.nomor || '').replace(/\s/g, '').toUpperCase();
  const kode = String(q.kode || '');
  const r = (await baris('es_keluar')).find(x => x.Link_PDF && (kode ? x.cek === kode : nomor && x.Nomor_Surat.toUpperCase() === nomor));
  if (!r) return { ok: false };
  const kolom = ['Nomor_Surat', 'Tanggal_Surat', 'Jenis_Surat', 'Penandatangan', ...(kode ? ['Tujuan_Penerima', 'Perihal'] : [])];
  return { ok: true, data: Object.fromEntries(kolom.map(k => [k.replace('_', ' '), r[k]])) };
}

// Kelola BMD: satu baris per barang, isi lengkap di kolom "isi"
async function bmd(b) {
  if (!env.BMD_KEY || b.pin !== env.BMD_KEY) return { error: 'Kunci akses salah.' };
  await run('CREATE TABLE IF NOT EXISTS bmd_barang (urut INTEGER PRIMARY KEY, kib TEXT, kode TEXT, nama TEXT, jumlah TEXT, harga TEXT, tanggal TEXT, isi TEXT)');
  const rev = Number(await setelan('bmd_rev') || 0);
  const barang = (await semua('SELECT isi FROM bmd_barang ORDER BY urut')).map(x => JSON.parse(x.isi));
  const ttd = JSON.parse(await setelan('bmd_ttd') || 'null');
  if (b.aksi === 'muat') return { rev, barang, ttd };
  if (b.aksi !== 'simpan' || !Array.isArray(b.barang)) return { error: 'Perintah tidak dikenali.' };
  if (Number(b.rev) !== rev) return { error: 'Data di database sudah berubah dari perangkat lain. Buka Pengaturan lalu ambil data terbaru.' };
  if (!b.barang.length && barang.length > 1) return { error: 'Penyimpanan ditolak karena akan mengosongkan semua barang.' };
  if (b.barang.length > 3000) return { error: 'Terlalu banyak barang.' };
  await simpanSetelan('bmd_cadangan', JSON.stringify(barang));
  await db.batch([
    db.prepare('DELETE FROM bmd_barang'),
    ...b.barang.map(x => db.prepare('INSERT INTO bmd_barang (kib, kode, nama, jumlah, harga, tanggal, isi) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(...[x.j, x.aset, x.nama, x.jumlah, x.harga, x.tgl].map(v => String(v ?? '')), JSON.stringify(x))),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_ttd', JSON.stringify(b.ttd ?? null)),
    db.prepare('INSERT OR REPLACE INTO setelan VALUES (?, ?)').bind('bmd_rev', String(rev + 1))
  ]);
  return { rev: rev + 1 };
}

export default {
  async fetch(req, e) {
    env = e; db = e.DB;
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      await siapkan();
      const u = new URL(req.url), q = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const b = JSON.parse(await req.text());
        const a = String(b.action || '');
        if (b.aksi) return out(await bmd(b));
        return out(await (a.startsWith('es_') ? esurat(b, a, u.origin) : aksi(b, u.origin)));
      }
      if (q.cek) return Response.redirect('https://sdn05tekarang.sch.id/cek.html?kode=' + encodeURIComponent(q.cek), 302);
      if (q.action === 'cek_surat') return out(await cekSurat(q));
      if (req.method === 'PUT') {
        const pw = decodeURIComponent((req.headers.get('Authorization') || '').slice(7));
        if (!await cekSandi(pw)) return out({ error: 'Kata sandi admin salah.' }, 401);
        const l = await req.json();
        if (!Array.isArray(l) || l.length > 30 || !l.every(x => x?.nama && String(x.url).startsWith('https://')))
          return out({ error: 'Nama wajib diisi dan alamat harus diawali https://' }, 400);
        await db.batch([db.prepare('DELETE FROM link'), ...l.map(x => db.prepare('INSERT INTO link (nama, url) VALUES (?, ?)').bind(String(x.nama), String(x.url)))]);
        return out({ ok: true });
      }
      if (q.gambar) {
        const g = (await semua('SELECT isi FROM gambar WHERE id = ?', q.gambar))[0];
        if (!g) return new Response('Tidak ada', { status: 404 });
        const [kepala, isi] = g.isi.split(',');
        return new Response(Uint8Array.from(atob(isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': kepala.slice(5, -7), 'X-Content-Type-Options': 'nosniff' } });
      }
      if (['lacak', 'berita_list', 'kalender_list', 'pengumuman_list'].includes(q.action)) return out(await aksi(q, u.origin));
      return out(await semua('SELECT nama, url FROM link ORDER BY id'));
    } catch (err) {
      return out(gagal(err.message));
    }
  }
};
