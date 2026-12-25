export default {
  async fetch(request, env) {
    let mode;
    try {
      mode = (await env.DB.prepare("SELECT v FROM setelan WHERE k = ?").bind("erapor_mode").first())?.v || "buka";
    } catch { return halaman("maintenance"); }
    if (mode !== "buka") return halaman(mode === "tutup" ? "tutup" : "maintenance");
    try {
      const response = await fetch(request);
      if ([530,502,504].includes(response.status)) return halaman("maintenance");
      return response;
    } catch { return halaman("maintenance"); }
  }
};
async function halaman(mode) {
  const judul = mode === "tutup" ? "Periode penilaian belum dimulai" : "Sistem sedang dalam pemeliharaan";
  const pesan = mode === "tutup" ? "Akses e-Rapor akan dibuka sesuai jadwal penilaian sekolah." : "Silakan coba kembali nanti.";
  return new Response(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${judul}</title><style>body{font:16px system-ui;background:#fff1f2;color:#1e293b;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;box-sizing:border-box}main{background:white;border-top:5px solid #881337;border-radius:16px;padding:32px;max-width:480px;text-align:center}img{width:56px}h1{font-size:1.5rem}a{color:#881337}</style><main><img src="https://sdn05tekarang.sch.id/img/logo.webp" alt="Logo sekolah"><p>SDN 05 Tekarang</p><h1>${judul}</h1><p>${pesan}</p><a href="https://sdn05tekarang.sch.id">Portal sekolah</a></main></html>`,{status:503,headers:{"Content-Type":"text/html; charset=UTF-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}
