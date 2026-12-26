"""Lalu lintas antar-origin sepenuhnya dilayani berkas dan respons sintetis."""
from pathlib import Path
from urllib.parse import urlsplit
from shutil import which
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
domain="sdn05tekarang.sch.id"
admin="https://belutmetik."+domain+"/"
bos="https://bos."+domain+"/"
kode="a"*64
tujuan=bos
calls=[]

def respond(r):
    u=urlsplit(r.request.url)
    app=u.hostname.split(".")[0]
    folders={"sdn05tekarang":"web","bmd":"bmd","surat":"surat","belutmetik":"dist/belutmetik","bos":"dist/bos"}
    if app in folders:
        folder=root/folders[app]
        path=(folder/(u.path.strip("/") or "index.html")).resolve()
        if path.is_relative_to(folder) and path.is_file():
            return r.fulfill(path=path)
    if app=="challenges":
        return r.fulfill(content_type="application/javascript",body="window.turnstile={render:()=>1,getResponse:()=>'uji',reset:()=>{}}")
    if app=="sdn05-api":
        b=r.request.post_data_json if r.request.method=="POST" else {}
        a=b.get("action",b.get("aksi",""))
        calls.append(a)
        data=dict(ok=True,sitekey='uji',aplikasi=[],akun=1,aduan=0,versi=0)
        if a=="akun_profil":
            data["profil"]=dict(nama="Uji",superAdmin=True,peran=["Uji"],izin=1,aplikasi=[dict(kode="admin",nama="Belutmetik",url=admin),dict(kode="bos",nama="BOS",url=bos)])
        if a=="akun_pindah":
            data.update(verifikasi=admin,kode=kode)
        if a=="admin_login":
            data.update(url=tujuan,kode=kode)
        if a=="super_tukar":
            data.update(token="b"*64)
        if a in ["es_muat","muat"]:
            data.update(sukses=True,wajibPin=True,pemantau=True,ringkasan=dict(Baris=23))
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=data)
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    for app,session in [("surat","esurat_session_sdn05tekarang"),("bmd","bmd_session"),("belutmetik","sdn05_admin_session")]:
        page=browser.new_page(service_workers="block")
        page.set_default_timeout(4000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(e.stack))
        page.route("**/*",respond)
        url="https://"+app+"."+domain+"/"
        page.goto(url)
        page.evaluate("key=>sessionStorage[key]='uji'",session)
        page.reload()
        if app!="belutmetik":
            expect(page.locator("main")).to_contain_text("Baris — 23")
            expect(page.locator(".pn-sisi")).to_be_hidden()
            expect(page.locator(".pn-akun")).to_be_visible()
        else:
            for tujuan,label in [(bos,"BOS"),(admin,"Belutmetik")]:
                page.locator(".pn-pindah summary").click()
                page.locator(".pn-pindah-menu a",has_text=label).click()
                expect(page.locator("#admin-otp")).to_be_visible()
                page.wait_for_function("sessionStorage.pn_verifikasi && !location.hash && window.turnstile")
                page.fill("#admin-username","uji")
                page.fill("#admin-otp","123456")
                page.fill("#pw","contoh-sintetis")
                page.click("#masuk")
                page.wait_for_url(tujuan)
                expect(page.locator(".pn-pindah summary")).to_be_visible()
            assert calls.count("super_tukar")==2
        assert not errors,errors
        page.close()
    browser.close()
