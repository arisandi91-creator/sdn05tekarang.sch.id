"""Simulasi UI Surat dan batas API tanpa koneksi produksi."""
from internal import load, sync_playwright, which, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = load(browser, "esurat")
    page.evaluate("""() => {
        STATE.arsipDigital = [
            {Kode_Arsip:'ARS-1', Judul_Dokumen:'Rapat', Keterangan:'No: SK/12', Link_File:'https://example.invalid/file'},
            {Kode_Arsip:'ARS-2', Judul_Dokumen:'Kegiatan', Keterangan:'Buku &#34;IPA&#34;'}
        ];
        STATE.agendaMasuk = [{No_Agenda:'001', Instansi_Pengirim:'Dinas', Perihal:'Rapat'}];
        STATE.agendaKeluar = [{Nomor_Surat:'002', Tujuan_Penerima:'Komite', Perihal:'Undangan'}];
    }""")
    for section, query, match in [
        ('arsip','  sk/12  ','ARS-1'), ('arsip','"ipa"','ARS-2'),
        ('masuk',' DINAS ','001'), ('keluar','komite','002'),
        ('arsip','example.invalid','Tidak ada hasil yang cocok'),
        ('keluar','Nomor_Surat','Tidak ada hasil yang cocok'),
        ('masuk','No_Agenda','Tidak ada hasil yang cocok'),
    ]:
        page.locator('#cari-'+section).evaluate("""(el,query) => {
            el.value=query;
            el.dispatchEvent(new Event('input'));
        }""", query)
        expect(page.locator('#tbody-'+section)).to_contain_text(match)
        expect(page.locator('#tbody-'+section+' tr')).to_have_count(1)

    page.evaluate("""() => {
        STATE.kamus = [{Kategori_Form:'UNDANGAN', Nama_Jenis_Surat:'Undangan', Kode_Klasifikasi:'005'}];
        document.querySelector('#pilih-jenis-surat').replaceChildren(new Option('Undangan','0'));
        document.querySelector('#und-perihal').value='Rapat';
        document.querySelector('#und-tujuan').value='Komite';
        document.querySelector('#spt-pilih-ptk').value='';
        window.refreshes=0;
        muatDataAwal=()=>refreshes++;
        window.fetch=async (url, options)=>{
            window.sent=JSON.parse(options.body);
            return Response.json(window.reply);
        };
    }""")
    success = dict(sukses=True, nomorSurat='005/001', tanggalSurat='1 Januari 2026',
                   linkDocs='https://example.invalid/doc', linkPdf='https://example.invalid/pdf',
                   modeTte='TTE-QR', urlVerifikasi='https://example.invalid/cek')
    for reply in [success, dict(ok=False,error='Gagal uji'), dict(sukses=True)]:
        page.evaluate("""reply => {
            window.reply=reply;
            prosesBuatSurat(new Event('submit'));
        }""", reply)
        page.wait_for_function("document.querySelector('#overlay-loading').classList.contains('hidden')")
        assert page.evaluate("sent.action==='es_surat' && sent.tujuanPenerima==='Komite' && sent.ringkasanPerihal==='Rapat'")
        assert page.evaluate('refreshes') == 1
        hidden = page.locator('#kartu-hasil-surat').evaluate("el=>el.classList.contains('hidden')")
        assert hidden == (reply != success)
        if not hidden:
            expect(page.locator('#hasil-nomor-surat')).to_have_text('005/001')
            expect(page.locator('#hasil-link-pdf')).to_have_attribute('href',success['linkPdf'])
        else:
            expect(page.locator('[id^="hasil-link-"][href]')).to_have_count(0)
            expect(page.locator('#alert-info')).to_contain_text(reply.get('error','belum lengkap'))
    browser.close()
    print('7 pencarian dan 3 respons penerbitan lulus')
