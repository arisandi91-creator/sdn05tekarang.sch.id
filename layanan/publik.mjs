import { standar, unsur } from './skm.mjs';
const api = 'https://sdn05-api.arisandi91.workers.dev/';
const add = (p, tag, text = '', props = {}) => {
  const n = Object.assign(document.createElement(tag), { textContent: text }, props);
  p.append(n);
  return n;
};
const q = (id) => document.getElementById(id),
  msg = q('pesan');
async function buka() {
  const r = await (await fetch(api + '?action=skm_info', { signal: AbortSignal.timeout(15000) })).json();
  if (!r.ok) throw Error();
  const hasil = q('hasil');
  add(hasil, 'h2', 'Indeks Kepuasan Masyarakat');
  if (!r.data.length) add(hasil, 'p', 'Belum tersedia.');
  for (const x of r.data)
    add(
      hasil,
      'article',
      x.periode + ' · IKM ' + x.indeks + ' · Mutu ' + x.mutu + ' · ' + x.jumlah + ' respons',
    );
  if (!r.aktif) {
    msg.textContent = 'Survei belum dibuka.';
    return;
  }
  add(
    q('isi'),
    'p',
    'Jawaban digunakan untuk evaluasi layanan. Hanya rekap diterbitkan. Jangan mencantumkan nama anak, NIK, NIP atau data pribadi. Kode acak disimpan di perangkat untuk membatasi pengiriman berulang.',
  );
  const f = add(q('isi'), 'form');
  const pilih = add(add(f, 'label', 'Layanan yang diterima '), 'select', '', { required: true });
  add(pilih, 'option', 'Pilih layanan', { value: '' });
  standar.forEach(([nama], i) => add(pilih, 'option', nama, { value: String(i) }));
  unsur.forEach(([, pertanyaan, pilihan], i) => {
    const box = add(f, 'fieldset');
    add(box, 'legend', pertanyaan);
    pilihan.split('|').forEach((v, n) => {
      const l = add(box, 'label');
      add(l, 'input', '', { type: 'radio', required: true, name: 'u' + i, value: String(n + 1) });
      l.append(' ' + v);
    });
  });
  const saran = add(add(f, 'label', 'Kritik dan saran (opsional)'), 'textarea', '', { maxLength: 1000 });
  const target = add(f, 'div');
  const submit = add(f, 'button', 'Kirim jawaban', { disabled: true });
  await new Promise((resolve, reject) =>
    add(document.head, 'script', '', {
      src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
      onload: resolve,
      onerror: reject,
    }),
  );
  const widget = turnstile.render(target, {
    sitekey: r.sitekey,
    action: 'skm_kirim',
    language: 'id',
    size: 'flexible',
  });
  let id = crypto.randomUUID(),
    perangkat = crypto.randomUUID();
  try {
    perangkat = localStorage.skm_perangkat || perangkat;
    localStorage.skm_perangkat = perangkat;
  } catch {}
  submit.disabled = false;
  msg.textContent = '';
  f.oninput = () => (id = crypto.randomUUID());
  f.onsubmit = async (e) => {
    e.preventDefault();
    const turn = turnstile.getResponse(widget);
    if (!turn) {
      msg.textContent = 'Selesaikan verifikasi.';
      return;
    }
    const data = new FormData(f);
    submit.disabled = true;
    try {
      const result = await (
        await fetch(api, {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            action: 'skm_kirim',
            id,
            perangkat,
            layanan: Number(pilih.value),
            nilai: unsur.map((_, i) => Number(data.get('u' + i))),
            saran: saran.value,
            turnstile: turn,
          }),
        })
      ).json();
      if (!result.ok) throw Error(result.error);
      f.remove();
      msg.textContent = 'Terima kasih. Jawaban Anda telah diterima.';
    } catch (err) {
      msg.textContent = err.message;
      turnstile.reset(widget);
      submit.disabled = false;
    }
  };
}
// Standar tidak bergantung pada koneksi atau status penerimaan survei.
add(q('standar'), 'h2', 'Informasi standar pelayanan');
add(q('standar'), 'p', 'Acuan: SK Nomor 400.3.11/09/SDN.05/2026 tanggal 5 Januari 2026. Konfirmasi ketentuan yang berlaku kepada sekolah.');
for (const [nama, waktu] of standar) add(q('standar'), 'p', nama + ' · Gratis · ' + waktu);
buka().catch(() => (msg.textContent = 'Survei dan hasil IKM belum dapat dimuat. Silakan coba kembali.'));
