const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyVEEtas-gF17KxPAJ0GdcO7ZVR_RCyyTy9YpYSslp8WUONTqhKCzcy8grSX5JbdVYx/exec';

async function kirimKeSheets(payload) {
  const respon = await fetch(WEB_APP_URL, {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (!respon.ok) {
    throw new Error('Gagal terhubung ke server layanan sekolah.');
  }

  const hasil = await respon.json();
  if (!hasil.ok) {
    throw new Error(hasil.error || 'Terjadi kesalahan saat memproses data.');
  }

  return hasil;
}

async function simpanLayanan(tabel, data) {
  return await kirimKeSheets({
    action: 'simpan',
    tabel: tabel,
    data: data
  });
}

async function lacakPengaduan(tiket) {
  return await kirimKeSheets({
    action: 'lacak',
    tiket: tiket
  });
}

async function adminApi(action, payloadTambahan) {
  return await kirimKeSheets(Object.assign({ action: action }, payloadTambahan || {}));
}

async function ambilKalenderPendidikan(paksaSegar) {
  const KUNCI_CACHE = 'sdn05_kalender_cache_v1';
  const DURASI_CACHE = 3 * 60 * 1000;

  if (!paksaSegar) {
    try {
      const mentah = sessionStorage.getItem(KUNCI_CACHE);
      if (mentah) {
        const paket = JSON.parse(mentah);
        if (paket && (Date.now() - paket.waktu) < DURASI_CACHE && paket.hasil) {
          return paket.hasil;
        }
      }
    } catch (e) {}
  }

  let hasil;
  try {
    const respon = await fetch(WEB_APP_URL + '?action=kalender_list');
    if (!respon.ok) throw new Error('Gagal memuat kalender.');
    hasil = await respon.json();
    if (!hasil.ok) throw new Error(hasil.error || 'Data kalender tidak valid.');
  } catch (err) {
    hasil = await kirimKeSheets({ action: 'kalender_list' });
  }

  try {
    sessionStorage.setItem(KUNCI_CACHE, JSON.stringify({
      waktu: Date.now(),
      hasil: hasil
    }));
  } catch (e) {}

  return hasil;
}

function formatTanggalHijriah(dateObj, offsetHari, opsiFormat) {
  const tglGeser = new Date(dateObj.getTime() + (Number(offsetHari) || 0) * 86400000);
  const opsi = opsiFormat || { day: 'numeric', month: 'long', year: 'numeric' };
  try {
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', opsi).format(tglGeser);
  } catch (e) {
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic', opsi).format(tglGeser);
  }
}