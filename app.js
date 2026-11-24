const SUPABASE_URL = 'https://qiocjhzkyhxubtrqlibz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_7PwyaaTxbDbHhx9h9J9waQ_zUF_L0xs';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function pasangTtd(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  let gambar = false, ada = false;
  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height];
  };
  canvas.addEventListener('pointerdown', e => { gambar = true; ctx.beginPath(); ctx.moveTo(...pos(e)); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!gambar) return; ctx.lineTo(...pos(e)); ctx.stroke(); ada = true; });
  canvas.addEventListener('pointerup', () => gambar = false);
  return {
    ada: () => ada,
    data: () => canvas.toDataURL('image/png'),
    hapus: () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ada = false; }
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form[data-tabel]');
  if (!form) return;
  const pesan = document.getElementById('pesan');
  const cv = document.getElementById('ttd');
  const ttd = cv ? pasangTtd(cv) : null;
  const hapus = document.getElementById('hapus-ttd');
  if (hapus && ttd) hapus.onclick = ttd.hapus;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (ttd && !ttd.ada()) { pesan.textContent = 'Mohon isi tanda tangan terlebih dahulu.'; return; }
    pesan.textContent = 'Mengirim...';
    const data = Object.fromEntries(new FormData(form));
    if (ttd) data.tanda_tangan = ttd.data();
    for (const k in data) if (k.startsWith('nilai_')) data[k] = parseInt(data[k], 10);
    let tiket = '';
    if (form.dataset.tiket) {
      tiket = 'ADU-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      data.tiket = tiket;
      if (data.anonim) data.nama = '';
      delete data.anonim;
    }
    const { error } = await db.from(form.dataset.tabel).insert(data);
    if (error) { console.error(error); pesan.textContent = 'Gagal mengirim: ' + error.message; return; }
    pesan.textContent = 'Terima kasih, data Anda sudah tercatat.' + (tiket ? ' Nomor tiket Anda: ' + tiket + ' (simpan nomor ini).' : '');
    form.reset();
    if (ttd) ttd.hapus();
  });
});