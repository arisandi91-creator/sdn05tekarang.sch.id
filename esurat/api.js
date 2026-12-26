// Pengganti google.script.run: mengirim permintaan ke Worker
const API = 'https://sdn05-api.arisandi91.workers.dev/';
const aman = v => typeof v === 'string' ? v.replace(/[<>"]/g, c => `&#${c.charCodeAt(0)};`) : v;
window.google = { script: { get run() {
  let ok = () => {}, gagal = e => alert(e.message);
  const kirim = body => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    return fetch(API, { method: 'POST', signal: controller.signal, body: JSON.stringify(body) })
    .then(r => {
      if (!r.ok) throw Error('Layanan tidak tersedia (HTTP ' + r.status + ').');
      return r.json();
    })
    .then(h => {
      if (h.ok === false) throw Error(h.error);
      for (const k of ['agendaKeluar', 'agendaMasuk', 'arsipDigital'])
        h[k]?.forEach(r => Object.keys(r).forEach(f => r[f] = aman(r[f])));
      ok(h);
    })
    .catch(err => gagal(err.name === 'AbortError'
      ? Error('Waktu koneksi habis. Periksa koneksi dan coba kembali.')
      : err))
    .finally(() => clearTimeout(timer));
  };
  const run = {
    withSuccessHandler: f => (ok = f, run),
    withFailureHandler: f => (gagal = f, run),
    getInitialData: pin => kirim({ action: 'es_muat', pin }),
    generateSuratKeluar: p => kirim({ ...p, action: 'es_surat' }),
    simpanSuratMasuk: p => kirim({ ...p, action: 'es_masuk' }),
    simpanArsipDigital: p => kirim({ ...p, action: 'es_arsip' })
  };
  return run;
} } };
document.addEventListener('DOMContentLoaded', () => {
  for (const src of ['manual.js?v=4', 'pengaturan.js?v=7', 'https://sdn05tekarang.sch.id/panel.js?v=20']) document.body.appendChild(Object.assign(document.createElement('script'), { src, async: false }));
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://sdn05tekarang.sch.id/tema-bersama.css?v=7">');
  const label = document.querySelector('label[for="input-pin-sekolah"]');
  if (label) label.textContent = 'Kunci Akses Sekolah';
  const ket = document.querySelector('#layar-kunci-pin h1 + p');
  if (ket) ket.textContent = 'Masukkan kunci akses untuk membuka surat dan buku agenda.';
  document.getElementById('input-pin-sekolah').removeAttribute('inputmode');
  const header = document.querySelector('header .justify-between > div:last-child');
  header?.insertAdjacentHTML('afterbegin', '<a href="https://sdn05tekarang.sch.id" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">Portal sekolah</a>');
  document.querySelectorAll('header .w-10.h-10, #layar-kunci-pin .w-14').forEach(el => {
    el.className = 'w-12 h-12 mx-auto shrink-0';
    el.innerHTML = '<img src="https://sdn05tekarang.sch.id/img/logo.webp" alt="Logo SDN 05 Tekarang" class="w-full h-full object-contain">';
  });
});
