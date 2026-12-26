(() => {
  // Perpindahan yang tetap pada origin dan path yang sama hanya mengubah fragmen.
  window.addEventListener("hashchange", () => {
    if (/^#(verifikasi|tukar|pindah)=[a-f0-9]{64}$/.test(location.hash)) location.reload();
  });
  window.tampilPemantau = (ringkasan) => {
    const root = document.querySelector('main');
    root.classList.add('pn-pemantau');
    const main = document.createElement('section');
    main.id = 'pn-laporan';
    root.querySelector('#pn-laporan')?.remove();
    root.append(main);
    const judul = document.createElement('h2');
    judul.textContent = 'Ringkasan pemantauan';
    main.replaceChildren(judul);
    for (const [label, nilai] of Object.entries(ringkasan)) {
      const baris = document.createElement('p');
      baris.textContent = label + ' — ' + nilai;
      main.append(baris);
    }
    if (!document.getElementById('pn-batas')) {
      const style = document.createElement('style');
      style.id = 'pn-batas';
      style.textContent = '.pn-sisi,.pn-ikon,nav,main.pn-pemantau > :not(#pn-laporan){display:none!important}';
      document.head.append(style);
    }
  };
  const scope = document.currentScript.dataset.scope;
  const params = new URLSearchParams(location.hash.slice(1));
  const kode = params.get('tukar') || params.get(scope === 'admin' ? 'verifikasi' : 'pindah');
  if (!kode || !/^[a-f0-9]{64}$/.test(kode)) return;
  history.replaceState(null, '', location.pathname + location.search);
  const key =
    { admin: 'sdn05_admin_session', surat: 'esurat_session_sdn05tekarang' }[scope] || scope + '_session';
  for (const k of [key, 'pn_verifikasi', 'pn_kode_pindah']) sessionStorage.removeItem(k);
  if (!params.has('tukar')) {
    sessionStorage.setItem(scope === 'admin' ? 'pn_verifikasi' : 'pn_kode_pindah', kode);
    return;
  }
  document.documentElement.inert = true;
  fetch('https://sdn05-api.arisandi91.workers.dev/', {
    method: 'POST',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ action: 'super_tukar', scope, kode }),
  })
    .then((r) => r.json())
    .then((j) => {
      if (!j.ok || !j.token) throw Error();
      sessionStorage.setItem(key, j.token);
      location.reload();
    })
    .catch(() => {
      document.documentElement.inert = false;
      alert('Perpindahan gagal atau kedaluwarsa. Silakan masuk kembali.');
    });
})();
