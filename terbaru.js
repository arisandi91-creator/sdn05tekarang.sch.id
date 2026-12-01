(async () => {
  const k = document.getElementById('terbaru');
  if (!k) return;
  const { data, error } = await db.from('berita').select('id,created_at,jenis,judul')
    .eq('terbit', true).order('created_at', { ascending: false }).limit(3);
  if (error || !data.length) { k.textContent = 'Belum ada kabar terbaru.'; return; }
  data.forEach(r => {
    const a = document.createElement('a');
    a.className = 'baris';
    a.href = 'baca.html?id=' + r.id;
    const s = document.createElement('span');
    s.textContent = r.judul;
    const m = document.createElement('small');
    m.textContent = r.jenis.charAt(0).toUpperCase() + r.jenis.slice(1) + ' · ' +
      new Date(r.created_at).toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Pontianak' });
    s.append(m); a.append(s); k.append(a);
  });
})();
