    async function aksesWidget(scope, target, api) {
 const config=await (await fetch(api+'?action=turnstile_config')).json();
 if(!config.sitekey)throw Error('Verifikasi keamanan belum tersedia.');
 if(!window.turnstile)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)});
 return turnstile.render(target,{sitekey:config.sitekey,size:'flexible', language:'id', action:scope+'_login'});
}
async function aksesMasuk(scope,pin,widget,api){
 if(!sessionStorage.getItem('pn_kode_pindah')&&!document.getElementById('login-nip')?.value.trim())throw Error('Masukkan Username/NIP/NUPTK akun pribadi.');
 if(!pin)throw Error('Masukkan kata sandi.');
 if(widget===undefined||!window.turnstile||!turnstile.getResponse(widget))throw Error('Verifikasi keamanan belum selesai. Coba kembali setelah verifikasi berhasil.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{const r=await (await fetch(api,{method:'POST',signal:controller.signal,body:JSON.stringify({action:scope+'_login',pin,nip:document.getElementById('login-nip')?.value.trim()||'',kode_pindah:sessionStorage.getItem('pn_kode_pindah')||'',turnstile:turnstile.getResponse(widget)})})).json();if(!r.ok){if(/^(Kode pindah (?:berakhir|sudah digunakan|tidak valid))\b/i.test(r.error||'')&&sessionStorage.getItem('pn_kode_pindah')){sessionStorage.removeItem('pn_kode_pindah');window.dispatchEvent(new Event('pn-pindah-invalid'));}throw Error(r.error);}sessionStorage.removeItem('pn_kode_pindah');return r.token}catch(e){if(e.name==='AbortError')throw Error('Waktu koneksi habis. Coba masuk kembali.');throw e;}finally{clearTimeout(timer);turnstile.reset(widget)}
}

let widgetEs;
const KUNCI_SESI_PIN = 'esurat_session_sdn05tekarang';
sessionStorage.removeItem('esurat_pin_sdn05tekarang');
    let PIN_AKTIF = '';

    function tanggalSekolah() {
      return new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Pontianak'}).format(new Date());
    }

    let STATE = {
      pengaturan: {},
      tahun: Number(tanggalSekolah().slice(0, 4)),
      kodeUnit: 'SDN.05',
      nomorUrutBerikutnya: '001',
      pegawai: [],
      kamus: [],
      agendaKeluar: [],
      agendaMasuk: [],
      arsipDigital: []
    };

    const BULAN_MAP = {
      januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
      juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11
    };

    document.addEventListener('DOMContentLoaded', () => {
      const hariIni = tanggalSekolah();
      document.getElementById('arsip-tahun').value = hariIni.slice(0, 4);
      document.getElementById('input-tanggal-surat').value = hariIni;
      document.getElementById('masuk-tgl-terima').value = hariIni;

      try {
        PIN_AKTIF = sessionStorage.getItem(KUNCI_SESI_PIN) || '';
      } catch (e) {
        PIN_AKTIF = '';
      }
      const input=document.getElementById('input-pin-sekolah');
      input.insertAdjacentHTML('afterend','<div id="es-turnstile"></div>');
      aksesWidget('surat','#es-turnstile',API).then(w=>widgetEs=w).catch(err=>{const el=document.getElementById('pesan-error-pin');el.textContent=err.message;el.classList.remove('hidden')});
      if (PIN_AKTIF) muatDataAwal(true);
    });

    async function prosesBukaKunciPin(e) {
      e.preventDefault();
      const inputEl = document.getElementById('input-pin-sekolah');
      const errEl = document.getElementById('pesan-error-pin');
      const btn=document.getElementById('btn-buka-pin');if(btn.disabled)return;btn.disabled=true;
      errEl.classList.add('hidden');
      try { if (!PIN_AKTIF) { PIN_AKTIF=await aksesMasuk('surat',inputEl.value,widgetEs,API); sessionStorage.setItem(KUNCI_SESI_PIN,PIN_AKTIF); inputEl.value=''; } await muatDataAwal(false); } catch(err){errEl.textContent=err.message;errEl.classList.remove('hidden');}finally{btn.disabled=false;}
    }

    function kunciAplikasi() {
      fetch(API,{method:'POST',body:JSON.stringify({action:'surat_logout',pin:PIN_AKTIF})}).catch(()=>{});
      PIN_AKTIF = '';
      try { sessionStorage.removeItem(KUNCI_SESI_PIN); } catch (e) {}
      document.getElementById('input-pin-sekolah').value = '';
      document.getElementById('pesan-error-pin').classList.add('hidden');
      document.getElementById('layar-kunci-pin').classList.remove('hidden');
      document.getElementById('input-pin-sekolah').focus();
    }

    function tampilLoading(tampil, pesan) {
      const el = document.getElementById('overlay-loading');
      if (pesan) document.getElementById('teks-loading').textContent = pesan;
      el.classList.toggle('hidden', !tampil);
    }

    let timerAlert;
    function tampilAlert(pesan, tipe) {
      clearTimeout(timerAlert);
      const el = document.getElementById('alert-info');
      el.className = 'p-4 rounded-2xl border text-xs sm:text-sm font-semibold ' +
        (tipe === 'error'
          ? 'bg-red-50 border-red-300 text-red-800'
          : 'bg-emerald-50 border-emerald-300 text-emerald-800');
      el.textContent = pesan;
      el.classList.remove('hidden');
      if (tipe !== 'error') {
        timerAlert = setTimeout(() => el.classList.add('hidden'), 6000);
      }
    }

    function pilihTab(nama) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById('panel-' + nama).classList.remove('hidden');

      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('bg-tema', 'text-white', 'shadow-2xs');
        b.classList.add('text-slate-700', 'hover:bg-white');
      });
      const aktif = document.getElementById('tab-btn-' + nama);
      aktif.classList.add('bg-tema', 'text-white', 'shadow-2xs');
      aktif.classList.remove('text-slate-700', 'hover:bg-white');
    }

    function perbaruiInfoTte() {
      const terpilih = document.querySelector('input[name="mode-tte"]:checked');
      const mode = terpilih ? terpilih.value : 'TTE_QR';
      const el = document.getElementById('info-mode-tte');
      if (mode === 'TTE_QR') {
        el.textContent = 'TTE QR Verifikasi Elektronik';
        el.className = 'font-bold text-emerald-700';
      } else {
        el.textContent = 'Tanda Tangan Basah (Manual)';
        el.className = 'font-bold text-slate-700';
      }
    }

    let sedangMuat = null;
    function muatDataAwal(cekAwal) {
      if (sedangMuat) return sedangMuat;
      if (!PIN_AKTIF) return Promise.resolve();
      const sesi = PIN_AKTIF;
      tampilLoading(true, 'Memeriksa akses & memuat data...');
      sedangMuat = google.script.run
        .withSuccessHandler(res => {
          tampilLoading(false);
          if (PIN_AKTIF !== sesi) return;
          if (!res) {
            tampilAlert('Respons server kosong. Pastikan Deploy diatur ke "Jalankan sebagai: Saya" dan "Yang memiliki akses: Siapa saja".', 'error');
            return;
          }

          if (res.terkunci) {
            document.getElementById('layar-kunci-pin').classList.remove('hidden');
            PIN_AKTIF = '';
            sessionStorage.removeItem(KUNCI_SESI_PIN);
            if (sesi) {
              const errEl = document.getElementById('pesan-error-pin');
              errEl.textContent = res.pesan || 'PIN akses salah.';
              errEl.classList.remove('hidden');
            }
            document.getElementById('input-pin-sekolah').focus();
            return;
          }

          // PIN valid -> buka layar kunci & simpan di sesi browser
          document.getElementById('layar-kunci-pin').classList.add('hidden');
          if (res.wajibPin) {
            document.getElementById('btn-kunci-aplikasi').classList.remove('hidden');
            try { sessionStorage.setItem(KUNCI_SESI_PIN, PIN_AKTIF); } catch (e) {}
          }

          window.dispatchEvent(new Event('pn-login-ok'));
          if (res.pemantau) return window.tampilPemantau(res.ringkasan);
          STATE = res;

          document.getElementById('badge-nomor-berikutnya').textContent = `Urutan: #${STATE.nomorUrutBerikutnya}`;
          document.getElementById('info-kepsek').textContent = STATE.pengaturan?.NAMA_KEPSEK || 'Belum ditetapkan di Belutmetik';

          isiDropdownKamus();
          isiDropdownPegawai();
          cekKronologiTanggal();
          renderTabelKeluar();
          renderTabelMasuk();
          renderTabelArsip();
        })
        .withFailureHandler(err => {
          tampilLoading(false);
          if (PIN_AKTIF !== sesi) return;
          const pesan = 'Gagal memuat data sekolah: ' + err.message;
          tampilAlert(pesan, 'error');
          if (!document.getElementById('layar-kunci-pin').classList.contains('hidden')) {
            const el = document.getElementById('pesan-error-pin');
            el.textContent = pesan + '. Tekan tombol masuk untuk mencoba memuat ulang.';
            el.classList.remove('hidden');
          }
        })
        .getInitialData(sesi).finally(() => { sedangMuat = null; });
      return sedangMuat;
    }

    function isiDropdownKamus() {
      const sel = document.getElementById('pilih-jenis-surat');
      sel.innerHTML = '<option value="">-- Pilih Jenis Surat --</option>';

      STATE.kamus.forEach((item, idx) => {
        const docId = String(item.ID_Template_Docs || '').trim();
        const siap = docId !== '' && !docId.startsWith('(');
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${item.Kode_Klasifikasi} — ${item.Nama_Jenis_Surat}${siap ? '' : ' (Template Belum Diisi)'}`;
        sel.appendChild(opt);
      });

      if (STATE.kamus.length > 0) {
        const indeksSiap = STATE.kamus.findIndex(k => {
          const id = String(k.ID_Template_Docs || '').trim();
          return id !== '' && !id.startsWith('(');
        });
        sel.value = indeksSiap !== -1 ? String(indeksSiap) : '0';
        onUbahJenisSurat();
      }
    }

    function isiDropdownPegawai() {
      const sel = document.getElementById('spt-pilih-ptk');
      sel.innerHTML = '<option value="">-- Pilih Guru / Tenaga Kependidikan --</option>';
      STATE.pegawai.forEach((p, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${p.Nama_Lengkap} (${p.Jabatan || 'PTK'})`;
        sel.appendChild(opt);
      });
    }

    function isiOtomatisPtk() {
      const idx = document.getElementById('spt-pilih-ptk').value;
      if (idx === '') return;
      const p = STATE.pegawai[Number(idx)];
      if (!p) return;
      document.getElementById('spt-nip').value = p.NIP_NUPTK || '-';
      document.getElementById('spt-pangkat').value = p.Pangkat_Golongan || '-';
      document.getElementById('spt-jabatan').value = p.Jabatan || '-';
    }

    function onUbahJenisSurat() {
      const idx = document.getElementById('pilih-jenis-surat').value;
      document.querySelectorAll('.blok-tipe-form').forEach(b => b.classList.add('hidden'));
      document.getElementById('wadah-khusus-mutasi').classList.add('hidden');

      const infoEl = document.getElementById('info-template-status');
      const btnSubmit = document.getElementById('btn-submit-surat');

      if (idx === '') {
        infoEl.textContent = '';
        perbaruiPratinjauNomor();
        return;
      }

      const item = STATE.kamus[Number(idx)];
      const kategori = String(item.Kategori_Form || 'UMUM').toUpperCase().trim();

      if (kategori === 'PEGAWAI') {
        document.getElementById('blok-form-PEGAWAI').classList.remove('hidden');
      } else if (kategori === 'SISWA' || kategori === 'MUTASI') {
        document.getElementById('blok-form-SISWA').classList.remove('hidden');
        if (kategori === 'MUTASI') {
          document.getElementById('wadah-khusus-mutasi').classList.remove('hidden');
        }
      } else if (kategori === 'UNDANGAN') {
        document.getElementById('blok-form-UNDANGAN').classList.remove('hidden');
      } else {
        document.getElementById('blok-form-UMUM').classList.remove('hidden');
      }

      const docId = String(item.ID_Template_Docs || '').trim();
      if (docId && !docId.startsWith('(')) {
        infoEl.textContent = `✓ Template siap (${item.Keterangan_Aturan || item.Kode_Jenis})`;
        infoEl.className = 'text-[11px] mt-1 text-emerald-700 font-semibold';
        btnSubmit.disabled = false;
        btnSubmit.classList.remove('opacity-50');
      } else {
        infoEl.textContent = '⚠ Template Google Docs belum selesai dibuat (isi kolom ID_Template_Docs di tab Kamus_Kode jika sudah siap).';
        infoEl.className = 'text-[11px] mt-1 text-amber-700 font-semibold';
        btnSubmit.disabled = true;
        btnSubmit.classList.add('opacity-50');
      }

      perbaruiPratinjauNomor();
    }

    function parseTanggalIndo_(teks) {
      const m = String(teks || '').trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
      if (!m) return null;
      const bulanIdx = BULAN_MAP[m[2].toLowerCase()];
      if (bulanIdx === undefined) return null;
      return new Date(Number(m[3]), bulanIdx, Number(m[1]), 8, 0, 0);
    }

    function cekKronologiTanggal() {
      const tglVal = document.getElementById('input-tanggal-surat').value;
      const box = document.getElementById('box-peringatan-sisipan');
      const teksEl = document.getElementById('teks-penjelasan-sisipan');
      const inputSisipan = document.getElementById('input-no-urut-sisipan');

      if (!tglVal || STATE.agendaKeluar.length === 0) {
        box.classList.add('hidden');
        inputSisipan.value = '';
        perbaruiPratinjauNomor();
        return;
      }

      const tglDipilih = new Date(tglVal + 'T08:00:00');
      const tahunDipilih = tglDipilih.getFullYear();

      const suratTahunIni = STATE.agendaKeluar
        .map(r => ({ ...r, dateObj: parseTanggalIndo_(r.Tanggal_Surat) }))
        .filter(r => r.dateObj && r.dateObj.getFullYear() === tahunDipilih)
        .reverse();

      if (suratTahunIni.length === 0) {
        box.classList.add('hidden');
        inputSisipan.value = '';
        perbaruiPratinjauNomor();
        return;
      }

      const suratTerakhir = suratTahunIni[suratTahunIni.length - 1];
      if (tglDipilih.getTime() < suratTerakhir.dateObj.getTime()) {
        const sebelumAtauSama = suratTahunIni.filter(r => r.dateObj.getTime() <= tglDipilih.getTime());
        let basisNomor = '000';
        if (sebelumAtauSama.length > 0) {
          basisNomor = String(sebelumAtauSama[sebelumAtauSama.length - 1].No_Urut || '001').split('.')[0];
        }

        const sisipanSudahAda = suratTahunIni.filter(r => String(r.No_Urut || '').startsWith(basisNomor + '.'));
        const huruf = String.fromCharCode(97 + sisipanSudahAda.length);
        const saranSisipan = `${basisNomor}.${huruf}`;

        inputSisipan.value = saranSisipan;
        teksEl.textContent = `Sudah ada surat terakhir tanggal ${suratTerakhir.Tanggal_Surat} (No. Urut ${suratTerakhir.No_Urut}). Agar urutan tanggal buku agenda tetap sah sesuai Tata Naskah Dinas, sistem otomatis menyarankan nomor sisipan "${saranSisipan}" untuk tanggal yang dipilih.`;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
        inputSisipan.value = '';
      }

      perbaruiPratinjauNomor();
    }

    function toggleKodeManual() {
      const aktif = document.getElementById('cek-kode-manual').checked;
      document.getElementById('wadah-kode-manual').classList.toggle('hidden', !aktif);
      perbaruiPratinjauNomor();
    }

    function perbaruiPratinjauNomor() {
      const idx = document.getElementById('pilih-jenis-surat').value;
      const pakaiManual = document.getElementById('cek-kode-manual').checked;
      const kodeManual = document.getElementById('input-kode-manual').value.trim();

      let kode = '400.3.5.1';
      if (pakaiManual && kodeManual) {
        kode = kodeManual;
      } else if (idx !== '' && STATE.kamus[Number(idx)]) {
        kode = STATE.kamus[Number(idx)].Kode_Klasifikasi || '400.3.5';
      }

      const tglVal = document.getElementById('input-tanggal-surat').value;
      const tahun = tglVal ? Number(tglVal.slice(0, 4)) : STATE.tahun;
      const noUrut = document.getElementById('input-no-urut-sisipan').value.trim() || STATE.nomorUrutBerikutnya;

      document.getElementById('pratinjau-nomor-surat').textContent =
        `${kode}/${noUrut}/${STATE.kodeUnit}/${tahun}`;
    }

    function prosesBuatSurat(e) {
      e.preventDefault();
      const idx = document.getElementById('pilih-jenis-surat').value;
      if (idx === '') return;

      const item = STATE.kamus[Number(idx)];
      const kategori = String(item.Kategori_Form || 'UMUM').toUpperCase().trim();
      const pakaiManual = document.getElementById('cek-kode-manual').checked;
      const kodeKlasifikasi = (pakaiManual && document.getElementById('input-kode-manual').value.trim())
        ? document.getElementById('input-kode-manual').value.trim()
        : item.Kode_Klasifikasi;

      const noUrutManual = document.getElementById('input-no-urut-sisipan').value.trim();
      const statusKode = noUrutManual
        ? 'Nomor Sisipan (Backdate)'
        : (pakaiManual || kategori === 'KHUSUS' ? 'Kode Khusus / Manual' : 'Baku');

      const radioTte = document.querySelector('input[name="mode-tte"]:checked');
      const modeTte = radioTte ? radioTte.value : 'TTE_QR';

      const ptkIdx = document.getElementById('spt-pilih-ptk').value;
      const namaPtk = ptkIdx !== '' ? STATE.pegawai[Number(ptkIdx)].Nama_Lengkap : '';

      let ringkasanPerihal = '';
      let tujuanPenerima = '';

      if (kategori === 'PEGAWAI') {
        ringkasanPerihal = document.getElementById('spt-keperluan').value;
        tujuanPenerima = namaPtk;
      } else if (kategori === 'SISWA' || kategori === 'MUTASI') {
        ringkasanPerihal = document.getElementById('ket-keperluan').value;
        tujuanPenerima = document.getElementById('ket-nama').value;
      } else if (kategori === 'UNDANGAN') {
        ringkasanPerihal = document.getElementById('und-perihal').value;
        tujuanPenerima = document.getElementById('und-tujuan').value;
      } else {
        ringkasanPerihal = document.getElementById('din-perihal').value;
        tujuanPenerima = document.getElementById('din-tujuan').value;
      }

      const payload = {
        pin: PIN_AKTIF,
        templateDocId: item.ID_Template_Docs,
        kodeKlasifikasi: kodeKlasifikasi,
        namaJenisSurat: item.Nama_Jenis_Surat,
        tanggalSurat: document.getElementById('input-tanggal-surat').value,
        noUrutManual: noUrutManual,
        statusKode: statusKode,
        modeTte: modeTte,
        ringkasanPerihal: ringkasanPerihal,
        tujuanPenerima: tujuanPenerima,

        dasarSurat: document.getElementById('spt-dasar').value,
        namaPtk: namaPtk,
        nipPtk: document.getElementById('spt-nip').value,
        pangkatGol: document.getElementById('spt-pangkat').value,
        jabatanPtk: document.getElementById('spt-jabatan').value,
        keperluanTugas: document.getElementById('spt-keperluan').value,
        hariTanggalKegiatan: kategori === 'UNDANGAN'
          ? document.getElementById('und-hari-tanggal').value
          : document.getElementById('spt-hari-tanggal').value,
        waktuKegiatan: kategori === 'UNDANGAN'
          ? document.getElementById('und-waktu').value
          : document.getElementById('spt-waktu').value,
        tempatKegiatan: kategori === 'UNDANGAN'
          ? document.getElementById('und-tempat').value
          : document.getElementById('spt-tempat').value,

        namaSubjek: document.getElementById('ket-nama').value,
        ttlSubjek: document.getElementById('ket-ttl').value,
        nisNisn: document.getElementById('ket-nisn').value,
        kelas: document.getElementById('ket-kelas').value,
        namaOrtu: document.getElementById('ket-ortu').value,
        alamatSubjek: document.getElementById('ket-alamat').value,
        tahunPelajaran: document.getElementById('ket-tapel').value,
        keperluanSurat: document.getElementById('ket-keperluan').value,
        sekolahTujuan: document.getElementById('ket-sekolah-tujuan').value,
        alasanPindah: document.getElementById('ket-alasan-pindah').value,

        sifatSurat: kategori === 'UNDANGAN' ? document.getElementById('und-sifat').value : document.getElementById('din-sifat').value,
        lampiran: kategori === 'UNDANGAN' ? document.getElementById('und-lampiran').value : document.getElementById('din-lampiran').value,
        perihalUndangan: document.getElementById('und-perihal').value,
        perihalSurat: document.getElementById('din-perihal').value,
        tujuanSurat: kategori === 'UNDANGAN' ? document.getElementById('und-tujuan').value : document.getElementById('din-tujuan').value,
        tempatTujuan: kategori === 'UNDANGAN' ? document.getElementById('und-tempat-tujuan').value : document.getElementById('din-tempat-tujuan').value,
        namaKegiatan: document.getElementById('und-kegiatan').value,
        agendaAcara: document.getElementById('und-agenda').value,
        paragrafPembuka: document.getElementById('din-pembuka').value,
        paragrafIsi: document.getElementById('din-isi').value,
        paragrafPenutup: document.getElementById('din-penutup').value
      };

      document.getElementById('kartu-hasil-surat').classList.add('hidden');
      for (const jenis of ['docs', 'pdf', 'verifikasi']) {
        document.getElementById('hasil-link-' + jenis).removeAttribute('href');
      }
      tampilLoading(true, modeTte === 'TTE_QR' ? 'Menyusun surat & membuat QR TTE...' : 'Menyusun Google Docs & mencetak PDF...');
      google.script.run
        .withSuccessHandler(res => {
          tampilLoading(false);
          if (!res?.sukses || !res.nomorSurat || !res.linkDocs || !res.linkPdf) {
            tampilAlert('Hasil penerbitan belum lengkap. Periksa agenda keluar sebelum mencoba lagi.', 'error');
            return;
          }

          document.getElementById('hasil-nomor-surat').textContent = res.nomorSurat;
          document.getElementById('hasil-tanggal-surat').textContent = res.tanggalSurat;
          document.getElementById('hasil-mode-tte').textContent = res.modeTte === 'TTE-QR'
            ? 'TTE QR Verifikasi Elektronik'
            : 'Tanda Tangan Basah (Manual)';
          document.getElementById('hasil-link-docs').href = res.linkDocs;
          document.getElementById('hasil-link-pdf').href = res.linkPdf;

          const linkVerif = document.getElementById('hasil-link-verifikasi');
          if (res.urlVerifikasi) {
            linkVerif.href = res.urlVerifikasi;
            linkVerif.classList.remove('hidden');
          } else {
            linkVerif.classList.add('hidden');
          }

          document.getElementById('kartu-hasil-surat').classList.remove('hidden');
          tampilAlert(`Surat ${res.nomorSurat} berhasil diterbitkan!`, 'sukses');
          muatDataAwal(true);
        })
        .withFailureHandler(err => {
          tampilLoading(false);
          tampilAlert('Gagal membuat surat: ' + err.message, 'error');
        })
        .generateSuratKeluar(payload);
    }

    /* ================= SURAT MASUK & ARSIP DIGITAL ================= */
    function bacaFileBase64(inputEl) {
      return new Promise((resolve, reject) => {
        const file = inputEl.files && inputEl.files[0];
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = String(reader.result).split(',')[1];
          resolve({ fileBase64: base64, fileName: file.name, mimeType: file.type });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    let sedangMenyimpan = false;
    const permintaanAgenda = {};
    for (const id of ['form-surat-masuk','form-arsip']) {
      const baru = () => { permintaanAgenda[id] = crypto.randomUUID(); };
      document.getElementById(id).addEventListener('input',baru);
      document.getElementById(id).addEventListener('reset',baru);
      baru();
    }

    async function prosesSimpanSuratMasuk(e) {
      e.preventDefault();
      if (sedangMenyimpan) return;
      sedangMenyimpan = true;
      tampilLoading(true, 'Menyimpan ke Agenda_Surat_Masuk...');
      try {
        const fileData = await bacaFileBase64(document.getElementById('masuk-file'));
        const payload = {
          permintaan: permintaanAgenda['form-surat-masuk'],
          pin: PIN_AKTIF,
          tanggalDiterima: document.getElementById('masuk-tgl-terima').value,
          tanggalSuratAsal: document.getElementById('masuk-tgl-surat').value,
          instansiPengirim: document.getElementById('masuk-asal').value,
          nomorSuratAsal: document.getElementById('masuk-nomor-asal').value,
          perihal: document.getElementById('masuk-perihal').value,
          disposisi: document.getElementById('masuk-disposisi').value,
          statusTindakLanjut: document.getElementById('masuk-status').value,
          ...(fileData || {})
        };

        await google.script.run
          .withSuccessHandler(res => {
            tampilLoading(false);
            if (!res?.sukses || !res.noAgenda) {
              tampilAlert('Konfirmasi belum lengkap. Periksa agenda masuk sebelum mencoba lagi.', 'error');
              return;
            }
            document.getElementById('form-surat-masuk').reset();
            document.getElementById('masuk-tgl-terima').value = tanggalSekolah();
            tampilAlert(`Surat masuk dicatat dengan nomor agenda ${res.noAgenda}.`, 'sukses');
            muatDataAwal(true);
          })
          .withFailureHandler(err => {
            tampilLoading(false);
            tampilAlert('Gagal menyimpan surat masuk: ' + err.message, 'error');
          })
          .simpanSuratMasuk(payload);
      } catch (err) {
        tampilLoading(false);
        tampilAlert('Gagal membaca file: ' + err.message, 'error');
      } finally {
        sedangMenyimpan = false;
      }
    }

    async function prosesSimpanArsip(e) {
      e.preventDefault();
      if (sedangMenyimpan) return;
      sedangMenyimpan = true;
      tampilLoading(true, 'Menyimpan ke Arsip_Digital...');
      try {
        const fileData = await bacaFileBase64(document.getElementById('arsip-file'));
        const payload = {
          permintaan: permintaanAgenda['form-arsip'],
          pin: PIN_AKTIF,
          tahun: document.getElementById('arsip-tahun').value,
          kategori: document.getElementById('arsip-kategori').value,
          nomorDokumen: document.getElementById('arsip-nomor-dok').value,
          tanggalDokumen: document.getElementById('arsip-tgl-dok').value,
          judulDokumen: document.getElementById('arsip-judul').value,
          keterangan: document.getElementById('arsip-keterangan').value,
          ...(fileData || {})
        };

        await google.script.run
          .withSuccessHandler(res => {
            tampilLoading(false);
            if (!res?.sukses || !res.kodeArsip) {
              tampilAlert('Konfirmasi belum lengkap. Periksa arsip sebelum mencoba lagi.', 'error');
              return;
            }
            document.getElementById('form-arsip').reset();
            document.getElementById('arsip-tahun').value = Number(tanggalSekolah().slice(0, 4));
            tampilAlert(`Arsip berhasil disimpan (${res.kodeArsip}).`, 'sukses');
            muatDataAwal(true);
          })
          .withFailureHandler(err => {
            tampilLoading(false);
            tampilAlert('Gagal menyimpan arsip: ' + err.message, 'error');
          })
          .simpanArsipDigital(payload);
      } catch (err) {
        tampilLoading(false);
        tampilAlert('Gagal membaca file: ' + err.message, 'error');
      } finally {
        sedangMenyimpan = false;
      }
    }

    /* ================= RENDER TABEL AGENDA & ARSIP ================= */
    function cocokPencarian(row, q) {
      if (!q) return true;
      return Object.entries(row).some(([key, value]) => {
        if (key.startsWith('Link_') || ['cek', 'Timestamp', 'Waktu_Input'].includes(key)) return false;
        const teks = String(value ?? '').replace(/&#(34|60|62);/g, (_, kode) => String.fromCharCode(kode));
        return teks.toLowerCase().includes(q);
      });
    }

    function renderTabelKeluar() {
      const q = (document.getElementById('cari-keluar').value || '').trim().toLowerCase();
      const tbody = document.getElementById('tbody-keluar');
      const data = STATE.agendaKeluar.filter(r => cocokPencarian(r, q));

      if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-slate-400">' + (q ? 'Tidak ada hasil yang cocok.' : 'Belum ada surat keluar.') + '</td></tr>';
        return;
      }

      tbody.innerHTML = data.map(r => `
        <tr class="hover:bg-slate-50">
          <td class="py-3 pr-3 whitespace-nowrap">
            <div class="font-mono font-bold text-slate-900">${r.Nomor_Surat}</div>
            ${r.Status_Kode ? `<span class="text-[10px] px-1.5 py-0.5 rounded ${String(r.Status_Kode).includes('TTE-QR') ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'} font-semibold">${r.Status_Kode}</span>` : ''}
          </td>
          <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${r.Tanggal_Surat}</td>
          <td class="py-3 px-3">
            <div class="font-bold text-slate-800">${r.Jenis_Surat}</div>
            <div class="text-slate-500 line-clamp-1">${r.Perihal}</div>
          </td>
          <td class="py-3 px-3 text-slate-700">${r.Tujuan_Penerima || '-'}</td>
          <td class="py-3 pl-3 text-right whitespace-nowrap space-x-1">
            ${r.Link_Docs && r.Link_Docs.startsWith('http') ? `<a href="${r.Link_Docs}" target="_blank" class="px-2 py-1 rounded bg-blue-50 text-blue-700 font-bold hover:bg-blue-100">Docs</a>` : ''}
            ${r.Link_PDF && r.Link_PDF.startsWith('http') ? `<a href="${r.Link_PDF}" target="_blank" class="px-2 py-1 rounded bg-red-50 text-tema font-bold hover:bg-red-100">PDF</a>` : ''}
          </td>
        </tr>
      `).join('');
    }

    function renderTabelMasuk() {
      const q = (document.getElementById('cari-masuk').value || '').trim().toLowerCase();
      const tbody = document.getElementById('tbody-masuk');
      const data = STATE.agendaMasuk.filter(r => cocokPencarian(r, q));

      if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-slate-400">' + (q ? 'Tidak ada hasil yang cocok.' : 'Belum ada surat masuk.') + '</td></tr>';
        return;
      }

      tbody.innerHTML = data.map(r => `
        <tr class="hover:bg-slate-50">
          <td class="py-3 pr-3 whitespace-nowrap">
            <div class="font-mono font-bold text-tema">${r.No_Agenda}</div>
            <div class="text-[11px] text-slate-400">${r.Tanggal_Diterima}</div>
          </td>
          <td class="py-3 px-3">
            <div class="font-bold text-slate-800">${r.Instansi_Pengirim}</div>
            <div class="text-[11px] text-slate-500 font-mono">${r.Nomor_Surat_Asal}</div>
          </td>
          <td class="py-3 px-3">
            <div class="text-slate-800">${r.Perihal}</div>
            <div class="text-[11px] text-amber-700 font-medium">${r.Disposisi || ''}</div>
          </td>
          <td class="py-3 pl-3 text-right whitespace-nowrap">
            ${r.Link_File_Arsip && r.Link_File_Arsip.startsWith('http') ? `<a href="${r.Link_File_Arsip}" target="_blank" class="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold">Lihat Scan</a>` : '<span class="text-slate-400">-</span>'}
          </td>
        </tr>
      `).join('');
    }

    function renderTabelArsip() {
      const q = (document.getElementById('cari-arsip').value || '').trim().toLowerCase();
      const tbody = document.getElementById('tbody-arsip');
      const data = STATE.arsipDigital.filter(r => cocokPencarian(r, q));

      if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-slate-400">' + (q ? 'Tidak ada hasil yang cocok.' : 'Belum ada dokumen arsip.') + '</td></tr>';
        return;
      }

      tbody.innerHTML = data.map(r => `
        <tr class="hover:bg-slate-50">
          <td class="py-3 pr-3 font-mono font-bold text-slate-800 whitespace-nowrap">${r.Kode_Arsip}</td>
          <td class="py-3 px-3 whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-full bg-emas-lembut border border-emas text-emas font-bold">${r.Kategori}</span>
            <span class="ml-1 text-slate-500">${r.Tahun}</span>
          </td>
          <td class="py-3 px-3">
            <div class="font-bold text-slate-900">${r.Judul_Dokumen}</div>
            <div class="text-[11px] text-slate-500">${r.Keterangan || ''}</div>
          </td>
          <td class="py-3 pl-3 text-right whitespace-nowrap">
            ${r.Link_File && r.Link_File.startsWith('http') ? `<a href="${r.Link_File}" target="_blank" class="px-2.5 py-1 rounded bg-tema-lembut text-tema font-bold hover:bg-red-100">Buka File</a>` : '-'}
          </td>
        </tr>
      `).join('');
    }
