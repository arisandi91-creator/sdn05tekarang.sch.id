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