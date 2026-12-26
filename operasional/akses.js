async function aksesWidget(scope, target, api) {
  const config = await (await fetch(api + '?action=turnstile_config')).json();
  if (!config.sitekey) throw Error('Verifikasi keamanan belum tersedia.');
  if (!window.turnstile)
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  return turnstile.render(target, {
    sitekey: config.sitekey,
    size: 'flexible',
    language: 'id',
    action: scope + '_login',
  });
}
async function aksesMasuk(scope, pin, widget, api) {
  if (!sessionStorage.getItem('pn_kode_pindah') && !document.getElementById('login-nip')?.value.trim())
    throw Error('Masukkan nama pengguna, NIP, atau NUPTK akun pribadi.');
  if (!pin) throw Error('Masukkan kata sandi.');
  if (widget === undefined || !window.turnstile || !turnstile.getResponse(widget))
    throw Error('Verifikasi keamanan belum selesai. Coba kembali setelah verifikasi berhasil.');
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 20000);
  try {
    const r = await (
      await fetch(api, {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          action: scope + '_login',
          pin,
          nip: document.getElementById('login-nip')?.value.trim() || '',
          kode_pindah: sessionStorage.getItem('pn_kode_pindah') || '',
          turnstile: turnstile.getResponse(widget),
        }),
      })
    ).json();
    if (!r.ok) {
      if (
        /^(Kode pindah (?:berakhir|sudah digunakan|tidak valid))\b/i.test(r.error || '') &&
        sessionStorage.getItem('pn_kode_pindah')
      ) {
        sessionStorage.removeItem('pn_kode_pindah');
        window.dispatchEvent(new Event('pn-pindah-invalid'));
      }
      throw Error(r.error);
    }
    sessionStorage.removeItem('pn_kode_pindah');
    return r.token;
  } catch (e) {
    if (e.name === 'AbortError') throw Error('Waktu koneksi habis. Coba masuk kembali.');
    throw e;
  } finally {
    clearTimeout(timer);
    turnstile.reset(widget);
  }
}
