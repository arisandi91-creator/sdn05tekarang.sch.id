const WEB_APP_URL = 'https://sdn05-api.arisandi91.workers.dev/';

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

function ambilKalenderPendidikan(paksaSegar) {
  return window.ambilDataPublik('kalender_list', paksaSegar);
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