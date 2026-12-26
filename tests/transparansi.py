import sys
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

web = Path(__file__).resolve().parents[1] / "web"
def respond(route):
    url = urlsplit(route.request.url)
    if url.hostname == "portal.test":
        if url.path == "/tailwind-portal.css":
            return route.fulfill(path=sys.argv[1])
        p = (web / url.path.strip("/")).resolve()
        if p.is_relative_to(web) and p.is_file():
            return route.fulfill(path=p)
    if url.query == "action=transparansi":
        return route.fulfill(headers={"Access-Control-Allow-Origin": "*"}, json={"ok": True, "data": [
            dict(scope="bos", sumber="BOS Reguler", tahun=2026, versi=2, ms=1,
                 pagu=1000, penerimaan=dict(total=None,rincian=[]), realisasi=0,sisa=1000,
                 bulan=[dict(bulan=i,realisasi=0 if i==1 else None) for i in range(1,13)]),
            dict(scope="skm",tahun=2026,periode="2026-S1",versi=1,ms=2,indeks=80,mutu="B",jumlah=10,rata=[3.2]*9),
            dict(scope="mutu",tahun=2025,versi=3,ms=2,indikator=[],belumTersedia=["A.1"])
        ]})
    route.abort()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(service_workers="block")
    page.route("**/*",respond)
    page.goto("https://portal.test/transparansi.html")
    expect(page.locator('article')).to_have_count(3)
    page.locator("summary").first.click()
    expect(page.locator("details").first).to_contain_text("Januari — Rp0")
    expect(page.locator("details").first).to_contain_text("Februari — Belum tersedia")
    expect(page.locator("article").filter(has_text="2026-S1")).to_contain_text("IKM 80")
    for w in [390,768,1024,1366]:
        page.set_viewport_size(dict(width=w,height=800))
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), w
    page.select_option("#tahun","2025")
    expect(page.locator('article')).to_have_count(1)
    browser.close()
