"""Ekspor Excel asli dengan data barang dan penandatangan tiruan."""
from datetime import datetime
from pathlib import Path
from sys import argv
from openpyxl import load_workbook
from internal import load, sync_playwright, which, expect


def check(page, semester):
    with page.expect_download(timeout=15000) as download:
        page.evaluate("""semester => {
            document.querySelector('#smt').value = semester;
            document.querySelector('#unduh').click();
            // Pengguna mengganti pilihan saat penandatangan masih dimuat.
            document.querySelector('#smt').value = '0';
        }""", semester)
    file = download.value
    suffix = '' if semester == '0' else '_Semester' + semester
    assert file.suggested_filename == f'KIB_BOSP_2026{suffix}_SDN05_Tekarang.xlsx', file.suggested_filename
    book = load_workbook(file.path().open('rb'), data_only=True, read_only=True)
    for index, row, total, qty, price in [(3,4,'H','I','AE'), (4,2,'G','H','AB')]:
        sheet = book.worksheets[index]
        amounts = {'0':[2,3], '1':[2], '2':[3]}[semester]
        for offset, amount in enumerate(amounts):
            r = str(row+offset)
            assert sheet[qty+r].value == amount
            assert sheet[price+r].value == 15000
            assert sheet[total+r].value == amount * 15000
            if index == 3:
                expected = datetime(2026,6,30) if amount == 2 else datetime(2026,7,1)
                assert sheet['F'+r].value == expected
        assert sheet[qty+str(row+len(amounts))].value is None
        sign = 202 if index == 3 else 659
        assert sheet[f'A{sign}'].value == 'Kepala uji'
        assert sheet[f'T{sign}'].value == 'Bendahara uji'
    book.close()
    print(file.suggested_filename, 'lulus')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = load(browser, 'bmd')
    page.add_script_tag(path=str(Path(argv[1]).resolve()))
    page.evaluate("""async () => {
        await muat(await (await fetch('template.xlsx')).arrayBuffer());
        segarTtd = async () => ({kepala:'Kepala uji', bend:'Bendahara uji', tempat:'Tekarang'});
        data.barang = ['B','E'].flatMap(j =>
            ['2025-12-31','2026-07-01','2026-06-30'].map((tgl,i) => ({
                j,tgl,aset:aset[j][0][0],nama:aset[j][0][1],jumlah:[9,3,2][i],harga:15000
            })));
        document.querySelector('#thn').value = '2026';
    }""")
    for semester in ('1','2','0'):
        check(page, semester)
    page.evaluate('''async () => {
        document.querySelector('#thn').value = '2024';
        await document.querySelector('#unduh').onclick();
    }''')
    expect(page.locator('#pesan')).to_have_text('Tidak ada barang pada periode itu.')
    page.evaluate('''async () => {
        document.querySelector('#thn').value = '2026';
        data.barang = Array.from({length:191},()=>({...data.barang[1]}));
        await document.querySelector('#unduh').onclick();
    }''')
    expect(page.locator('#pesan')).to_have_text('Baris template KIB B tidak cukup.')
    browser.close()
