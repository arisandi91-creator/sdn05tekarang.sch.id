"""Kalender dan pengumuman tanpa akses jaringan produksi."""
from collections import Counter
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlsplit
from internal import root, sync_playwright, which, expect

calls = Counter()
web = root / 'web'


def respond(route):
    url = urlsplit(route.request.url)
    if url.hostname == 'portal.test':
        path = (web / url.path.lstrip('/')).resolve()
        if path.is_relative_to(web) and path.is_file():
            return route.fulfill(path=path)
    if url.hostname == 'sdn05-api.arisandi91.workers.dev':
        action = parse_qs(url.query).get('action',[''])[0]
        calls[action] += 1
        if action == 'kalender_list' and calls[action] == 1:
            return route.abort()
        items = {
            'kalender_list':[dict(judul='Libur uji', tanggal_mulai='2026-12-31',
                                  tanggal_selesai='2027-01-01', jenis='Libur')],
            'pengumuman_list':[dict(id=i,judul=f'Berita {i}',isi='Uji',tanggal='2027-01-01',
                                    batas='2027-01-02') for i in [1,2]],
        }
        return route.fulfill(json=dict(ok=True,data=items[action]) if action in items else [],
                             headers={'Access-Control-Allow-Origin':'*'})
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for zone in ['UTC','Pacific/Kiritimati']:
        calls.clear()
        page = browser.new_page(timezone_id=zone,service_workers='block',viewport={'width':390,'height':840})
        page.clock.set_fixed_time(datetime(2026,12,31,17,15,tzinfo=timezone.utc))
        page.route('**/*',respond)
        errors = []
        page.on('pageerror',lambda e: errors.append(e))
        page.goto('https://portal.test/kalender.html')
        expect(page.locator('#info-hari-ini-masehi')).to_contain_text('1 Januari 2027')
        month = page.locator('#daftar-agenda-bulan')
        expect(month).to_contain_text('gagal')
        page.locator('#btn-bulan-lalu').click()
        expect(month).to_contain_text('Coba lagi')
        assert calls['kalender_list'] == 1
        month.get_by_role('button',name='Coba lagi').click()
        expect(month).to_contain_text('Libur uji')
        page.locator('#btn-hari-ini').click()
        expect(page.locator('#daftar-agenda-tanggal')).to_contain_text('Libur uji')
        page.locator('#btn-bulan-depan').click()
        expect(month).to_contain_text('Belum ada agenda')
        assert calls['kalender_list'] == 2
        page.goto('https://portal.test/pengumuman.html?id=2')
        expect(page.locator('#daftar h2')).to_have_text('Berita 2')
        expect(page.locator('#daftar')).to_contain_text('Batas 2 Januari 2027')
        page.locator('#umum-prev').click()
        expect(page.locator('#daftar h2')).to_have_text('Berita 1')
        assert page.url.endswith('?id=1')
        page.locator('#umum-next').click()
        assert page.url.endswith('?id=2')
        assert calls['pengumuman_list'] == 1
        assert not errors, errors
        print(zone, calls)
        page.close()
    browser.close()
