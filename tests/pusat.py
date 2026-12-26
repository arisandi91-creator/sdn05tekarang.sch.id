from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]/"dist"/"belutmetik"
def route(r):
    url=urlsplit(r.request.url)
    if url.hostname=="pusat.test":
        path=(root/(url.path.strip("/") or "index.html")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if url.hostname=="sdn05-api.arisandi91.workers.dev":
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,profil=dict(superAdmin=True,pribadi=False,nama="Super Admin",aplikasi=[],peran=["Super Admin"]),akun=3,aduan=2,data=[],aplikasi=[dict(scope="mutu",versi=0,sesi=1)]))
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(service_workers="block")
    page.set_default_timeout(3000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",route)
    page.goto("https://pusat.test")
    expect(page.locator("#pw")).to_be_visible()
    expect(page.locator("#admin-username,#admin-otp")).to_have_count(0)
    page.evaluate("sessionStorage.sdn05_admin_session='uji'")
    page.reload()
    assert not errors,errors
    expect(page.locator(".pn-isi")).to_contain_text("3 akun pegawai")
    for i in range(8):
        b=page.locator("#dash .pn-menu button").nth(i)
        expect(b.locator('svg')).to_have_count(1)
        b.click()
        expect(page.locator(".panel-tab:visible h2").first).to_have_text(b.inner_text())
    assert not errors,errors
    browser.close()
