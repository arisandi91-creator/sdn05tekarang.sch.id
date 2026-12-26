"""PDF sintetis dibentuk di memori. Seluruh permintaan dilayani lokal."""
from io import BytesIO
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from reportlab.pdfgen.canvas import Canvas

root=Path(__file__).resolve().parents[1]/"dist"/"bos"
def make(lines):
    buf=BytesIO()
    c=Canvas(buf)
    for i,s in enumerate(lines):
        c.drawString(20,800-18*i,s)
    c.save()
    return dict(name="dokumen.pdf",mimeType="application/pdf",buffer=buf.getvalue())

def respond(r):
    u=urlsplit(r.request.url)
    if u.hostname=="panel.test":
        path=(root/u.path.strip("/")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if u.hostname=="sdn05-api.arisandi91.workers.dev":
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,versi=0,profil=dict(izin=1,nama="Uji",peran=["Pengelola"],aplikasi=[])))
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(service_workers="block")
    page.set_default_timeout(6000)
    page.add_init_script("sessionStorage.bos_session='uji'")
    page.route("**/*",respond)
    page.goto("https://panel.test/index.html")
    page.get_by_text("Impor PDF").click()
    year=page.input_value('[name=tahun]')
    ident=["NPSN : 30100630","Nama Sekolah : SDN 05 Tekarang"]
    page.set_input_files('[name=rkas]',make(["KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) PER TAHAP",
        *ident,"TAHUN ANGGARAN : "+year,"Tahap : I DAN II","Total Penerimaan 1.000",
        "Kode Uraian Tahap I Tahap II Jumlah","01 A 600 400 1.000","01.01 B 600 400 1.000",
        "01.01.01 C 600 400 1.000","01.01.01 5.1.2 Contoh 600 400 1.000","Jumlah Belanja 600 400 1.000","1/1"]))
    page.set_input_files('[name=bulanan]',make(["BUKU PEMBANTU RINCIAN OBJEK BELANJA",
        "Bulan Januari Tahun "+year,*ident,"Anggaran Belanja : Rp 1.000",
        "Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran",
        "05-01-"+year+" B1 Privat 250 250 750","Total Realisasi 250","1/1"]))
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('main form [role=status]')).to_contain_text("Realisasi Rp250")
    browser.close()
