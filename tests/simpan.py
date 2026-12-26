"""Uji penyimpanan formulir Surat pada pergantian tahun WIB."""
from datetime import datetime, timezone
from internal import load, sync_playwright, which, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = load(browser, "esurat")
    page.clock.set_fixed_time(datetime(2026, 12, 31, 17, 15, tzinfo=timezone.utc))
    page.reload()
    expect(page.locator('#input-tanggal-surat')).to_have_value('2027-01-01')
    expect(page.locator('#masuk-tgl-terima')).to_have_value('2027-01-01')
    expect(page.locator('#arsip-tahun')).to_have_value('2027')
    page.evaluate("""() => {
        window.requests = [];
        window.refreshCount = 0;
        muatDataAwal = () => refreshCount++;
        window.fetch = async (_, opts) => {
            requests.push(JSON.parse(opts.body));
            return Response.json(window.reply);
        };
    }""")
    for index, (form, field, action, key) in enumerate([
        ('form-surat-masuk','masuk-perihal','es_masuk','noAgenda'),
        ('form-arsip','arsip-judul','es_arsip','kodeArsip'),
    ]):
        value = page.locator('#'+field)
        value.evaluate("el => el.value='Dokumen uji'")
        for reply in [{'ok':False,'error':'Koneksi gagal'}, {'sukses':True}, {'sukses':True,key:'UJI-001'}]:
            page.evaluate("""([id, response]) => {
                window.reply=response;
                requests.length=0;
                const form=document.getElementById(id);
                for(let i=0;i<2;i++) form.dispatchEvent(new Event('submit',{cancelable:true}));
            }""", [form,reply])
            page.wait_for_function("requests.length && document.querySelector('#overlay-loading').classList.contains('hidden')")
            assert page.evaluate('requests.map(r=>r.action)') == [action]
            expect(value).to_have_value('' if key in reply else 'Dokumen uji')
            assert page.evaluate('refreshCount') == index + int(key in reply)
            expect(page.locator('#alert-info')).to_contain_text(reply.get(key,reply.get('error','belum lengkap')))
    expect(page.locator('#masuk-tgl-terima')).to_have_value('2027-01-01')
    expect(page.locator('#arsip-tahun')).to_have_value('2027')
    print('Tanggal WIB dan enam simulasi simpan lulus')
    browser.close()
