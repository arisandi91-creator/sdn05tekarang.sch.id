"""Uji layar awal Surat dan bandingkan cetak BMD dengan revisi Git."""
from mimetypes import guess_type
from pathlib import Path
from shutil import which
from subprocess import check_output
from sys import argv
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
baseline = argv[1] if len(argv) > 1 else "8698e06"


def load(browser, app, ref=None):
    page = browser.new_page(service_workers="block")
    page.set_default_timeout(4000)

    def respond(route):
        url = urlsplit(route.request.url)
        folder = {"local.test": app, "sdn05tekarang.sch.id": "web"}.get(url.hostname)
        if folder:
            path = Path(folder) / (url.path.strip("/") or "index.html")
            if ".." not in path.parts and (root / path).is_file():
                if ref:
                    body = check_output(["git", "show", f"{ref}:{path}"], cwd=root)
                    return route.fulfill(body=body, content_type=guess_type(str(path))[0])
                return route.fulfill(path=root / path)
        route.abort()

    page.route("**/*", respond)
    page.goto("https://local.test/")
    return page


def prints(browser, ref, count=1):
    page = load(browser, "bmd", ref)
    page.evaluate("""count => {
        window.print = () => {};
        data.barang = Array.from({length:count}, (_, i) => ({
            nama:'Meja uji ' + String(i+1).padStart(3,'0'), aset:'123', tgl:'2026-01-01',
            kondisi:'Baik', ruang:{Kelas:count === 1 ? 2 : 1}
        }));
        document.querySelector('#pr').replaceChildren(new Option('Kelas','Kelas'));
        kir();
        segarTtd = async () => ({kepala:'Nama uji',tempat:'Tekarang',nipK:'000'});
    }""", count)
    result = []
    for button, marker in [('ckir','Nama uji'), ('cstiker','unit 2')]:
        page.evaluate("id => document.getElementById(id).onclick()",button)
        expect(page.locator('#kertas')).to_contain_text(marker)
        pdf = page.pdf(format="A4", print_background=True)
        text = check_output(['pdftotext','-','-'],input=pdf).decode()
        if count > 1:
            assert len([part for part in text.split('\f') if part.strip()]) > 1
        for i in range(1,count+1):
            copies = 2 if button == 'cstiker' and count == 1 else 1
            assert text.count(f'Meja uji {i:03}') == copies, (button,i)

        raster = check_output(['pdftoppm','-r','96','-'],input=pdf)
        # Simpan bukti sintetis untuk diagnosis bila raster berbeda.
        from os import environ
        if environ.get('SDN_PRINT_ARTIFACTS'):
            folder = Path(environ['SDN_PRINT_ARTIFACTS'])
            folder.mkdir(parents=True, exist_ok=True)
            name = f"{'acuan' if ref else 'aktual'}-{count}-{button}"
            (folder / (name + '.pdf')).write_bytes(pdf)
        result.append(raster)
    page.close()
    return result


def main(pw):
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = load(browser, "surat")
    expect(page.locator(".pn-form").first).to_be_visible()
    assert page.evaluate("Array.from(document.styleSheets).some(s=>s.href?.includes('tailwind-surat.css') && s.cssRules.length)")
    for width in (1366,768,390):
        page.set_viewport_size(dict(width=width,height=850))
        field = page.locator("#login-nip")
        expect(field).to_be_visible()
        field.focus()
        expect(field).to_be_focused()
        box = field.bounding_box()
        print(width,box)
        assert box['x'] >= 0 and box['x'] + box['width'] <= width and box['height'] >= 44
    page.close()
    differences = []
    for count in (1, 60):
        before, after = prints(browser, baseline, count), prints(browser, None, count)
        differences.extend((count, name) for name, old, new in zip(('KIR', 'stiker'), before, after) if old != new)
    assert not differences, f"Raster cetak berbeda: {differences}"
    print("KIR dan stiker identik dengan",baseline)
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        main(playwright)
