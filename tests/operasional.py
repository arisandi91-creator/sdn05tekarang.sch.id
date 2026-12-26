from io import BytesIO
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from openpyxl import Workbook
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / "dist"
def fixture(tahun):
    wb = Workbook()
    wb.remove(wb.active)
    for title in ["1. PANDUAN PBD","2.1 REKOM. KESELURUHAN","2.2 REKOM. PRIORITAS",
                  "3. LEMBAR KERJA RKJP","4. LEMBAR KERJA ARKAS","2. LAPORAN RAPOR"]:
        wb.create_sheet(title)["A1"]="Privat"
    ws=wb.worksheets[-1]
    ws["A1"]=f"SDN 05 Tekarang {tahun}"
    ws["A6"]="Privat"
    ws["J5"]="Diperbarui tanggal 1 Juni"
    wb["2.2 REKOM. PRIORITAS"].append(["[CONTOH] Dilewati"])
    ws.append(["Kode","Indikator","Capaian","Skor","","Perubahan","Skor"])
    ws.append(["A.1","Literasi","Baik","82,5%","","Naik","76%"])
    ws.append(["A.2","[CONTOH]","Baik","99%"])
    ws.append(["A.1.skor","Privat"])
    buf=BytesIO()
    wb.save(buf)
    return dict(name="sintetis.xlsx",mimeType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",buffer=buf.getvalue())

saves=[]
conflicts=[]
def respond(r):
    u=urlsplit(r.request.url)
    if u.hostname=="panel.test":
        path=(root/u.path.strip("/")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if u.hostname=="sdn05-api.arisandi91.workers.dev" and r.request.method=="POST":
        b=r.request.post_data_json
        if b["action"]=="operasi_baca" and b.get("tabel")=="berita":
            return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,n=1,rows=[dict(id="uji-konflik",judul="Berita lama",isi="Isi awal",status="Draf",versi="versi-awal")]))
        if b["action"].endswith("_simpan"):
            saves.append(b)
            if b.get("data",{}).get("id")=="uji-konflik":
                conflicts.append(b)
                return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=False,kode="KONFLIK_VERSI",error="Data berubah. Muat ulang."))
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,profil=dict(izin=1,nama="Uji",peran=["Pengelola"],pribadi=True,aplikasi=[]),rows=[],versi=0,n=0,data={}))
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    for app in ["humas","layanan","bos","mutu"]:
        page=browser.new_page(service_workers="block")
        page.set_default_timeout(4000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",respond)
        page.add_init_script(f"sessionStorage.{app}_session='uji'")
        page.goto("https://panel.test/"+app+("/petugas" if app=="layanan" else "/index")+".html")
        assert not errors,errors
        expect(page.locator("main h1")).to_be_visible()
        for b in page.locator('nav button').all():
            expect(b.locator('svg')).to_have_count(1)
        if app=="humas":
            page.locator("nav").get_by_text("Berita",exact=True).click()
            page.get_by_text("Tambah",exact=True).click()
            page.fill('main [name=judul]','Berita')
            page.fill('main [name=isi]','Contoh')
            page.get_by_text("Simpan",exact=True).click()
            expect(page.locator("main form")).to_have_count(0)
            assert saves[-1]["data"]["status"]=="Draf"
            page.get_by_text("Kelola",exact=True).click()
            page.fill('main [name=judul]','Draf judul lokal')
            page.fill('main [name=isi]','Draf isi lokal')
            page.get_by_text("Simpan",exact=True).click()
            expect(page.locator('main form [role=alert]')).to_contain_text("Data berubah")
            expect(page.locator('main [name=judul]')).to_have_value("Draf judul lokal")
            expect(page.locator('main [name=isi]')).to_have_value("Draf isi lokal")
            expect(page.get_by_text("Simpan",exact=True)).to_be_enabled()
            assert conflicts[-1]["versi"]=="versi-awal"
            assert conflicts[-1]["data"]["judul"]=="Draf judul lokal"
        if app=="layanan":
            page.get_by_text("Rekap SKM",exact=True).click()
            expect(page.locator("main article")).to_contain_text("Belum ada respons")
        if app=="bos":
            page.locator("nav button").last.click()
            page.get_by_text("Tambah pencairan").click()
            y=page.input_value('[name=tahun]')
            page.fill('[name=tanggal]',y+"-01-01")
            page.fill('[name=nominal]',"500")
            page.get_by_text("Simpan privat").click()
            expect(page.locator("[name=nominal]")).to_have_count(0)
            assert saves[-1]["data"]["penerimaan"][0]["nominal"]==500
        if app=="mutu":
            page.set_input_files('[name=file]',fixture(page.input_value('[name=tahun]')))
            expect(page.locator("main article")).to_contain_text("Literasi — 82.5%")
            page.locator("main summary").click()
            page.get_by_text("Baca lembar kerja").click()
            expect(page.locator("main details")).to_contain_text("Privat")
            expect(page.locator("main details")).not_to_contain_text("Dilewati")
            page.check('[name=konfirmasi]')
            page.get_by_text("Simpan",exact=True).click()
            expect(page.locator("main article")).to_contain_text("Pilih berkas")
            assert saves[-1]["scope"]=="mutu" and "Privat" not in str(saves[-1])
        page.set_viewport_size(dict(width=390,height=800))
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),app
        assert not errors,errors
        page.close()
    browser.close()
