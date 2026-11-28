export const CODE_GS_TEMPLATE = `/**
 * =========================================================================
 * GOOGLE APPS SCRIPT WEB APP — E-MODUL LAJU REAKSI (PjBL-STEM & SCAFFOLDING)
 * Pengembang Modul Asli: Suharni (Magister Pendidikan Kimia UNY, 2026)
 * Integrasi Google Sheets + Web App Apps Script
 * =========================================================================
 * PETUNJUK SINGKAT:
 * 1. Buka Google Sheet baru -> menu Ekstensi -> Apps Script.
 * 2. Tempel kode ini ke dalam berkas "Code.gs".
 * 3. Buat berkas HTML bernama "Index" (Index.html), lalu tempel isi Index.html.
 * 4. Jalankan fungsi setupSheets() sekali dari editor (atau menu E-Modul di Sheet).
 * 5. Klik Terapkan (Deploy) -> Deployment baru -> Aplikasi web (Web app).
 */

var SHEET_CONFIG = {
  REKAP: 'Rekap_Jawaban',
  EKSPERIMEN: 'Data_Eksperimen',
  EVALUASI: 'Evaluasi_Formatif'
};

var HEADERS_REKAP = [
  'Timestamp', 'Email_Akun', 'Nama_Siswa', 'Kelas', 'Kelompok', 'NIS',
  'Faktor_Diuji', 'Skor_Kuis', 'Persentase_Kuis', 'Bagian_Dikunjungi',
  'concept', 'f1a', 'f1b', 'f1c', 'f2a', 'f2b', 'f2c',
  'f3a', 'f3b', 'f4a', 'f4b', 'f5a', 'f5b', 'f5c', 'f5d',
  'f6a', 'f6b', 'f6c', 'f6d', 'f6e', 'e1', 'e2', 'e3'
];

var HEADERS_EKSPERIMEN = [
  'Timestamp', 'Email_Akun', 'Nama_Siswa', 'Kelas', 'Kelompok', 'Faktor_Diuji',
  'A1_s', 'A2_s', 'A3_s', 'Rata2_A_s', 'Indikator_1_per_t_A',
  'B1_s', 'B2_s', 'B3_s', 'Rata2_B_s', 'Indikator_1_per_t_B',
  'Catatan_Pola_f4a', 'Catatan_Kendala_f4b'
];

var HEADERS_EVALUASI = [
  'Timestamp', 'Email_Akun', 'Nama_Siswa', 'Kelas', 'Kelompok',
  'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Skor_Total', 'Skor_Maks',
  'Uraian_e1', 'Uraian_e2', 'Uraian_e3'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('E-Modul Laju Reaksi')
    .addItem('1. Siapkan Struktur Tab Sheet', 'setupSheets')
    .addItem('2. Ringkasan Data Terkirim', 'tampilkanRingkasanGuru')
    .addToUi();
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'rekap') {
    var summary = getStatistikKelas();
    return ContentService
      .createTextOutput(JSON.stringify(summary))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return HtmlService
    .createHtmlOutputFromFile('Index')
    .setTitle('E-Modul Laju Reaksi | PjBL–STEM & Scaffolding')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getTargetSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function setupSheets() {
  var ss = getTargetSpreadsheet_();
  ensureTab_(ss, SHEET_CONFIG.REKAP, HEADERS_REKAP);
  ensureTab_(ss, SHEET_CONFIG.EKSPERIMEN, HEADERS_EKSPERIMEN);
  ensureTab_(ss, SHEET_CONFIG.EVALUASI, HEADERS_EVALUASI);
  return { ok: true, message: 'Semua tab E-Modul berhasil disiapkan.' };
}

function ensureTab_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground('#087f77')
      .setFontColor('#ffffff')
      .setFontWeight('bold');
  }
  return sheet;
}

function parseAvg_(arr) {
  var nums = [];
  for (var i = 0; i < arr.length; i++) {
    var v = Number(arr[i]);
    if (arr[i] !== '' && !isNaN(v) && v > 0) {
      nums.push(v);
    }
  }
  if (!nums.length) return null;
  var total = 0;
  for (var j = 0; j < nums.length; j++) total += nums[j];
  return total / nums.length;
}

function simpanJawabanSiswa(payload) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    throw new Error('Server sibuk memproses kiriman lain. Silakan coba beberapa detik lagi.');
  }

  try {
    if (!payload || !payload.nama || !payload.kelas) {
      throw new Error('Nama lengkap dan Kelas wajib diisi sebelum mengirim ke Google Sheet.');
    }

    var ss = getTargetSpreadsheet_();
    var sheetRekap = ensureTab_(ss, SHEET_CONFIG.REKAP, HEADERS_REKAP);
    var sheetExp = ensureTab_(ss, SHEET_CONFIG.EKSPERIMEN, HEADERS_EKSPERIMEN);
    var sheetEval = ensureTab_(ss, SHEET_CONFIG.EVALUASI, HEADERS_EVALUASI);

    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Jakarta', 'dd/MM/yyyy HH:mm:ss');
    var email = '';
    try {
      email = Session.getActiveUser().getEmail() || '';
    } catch (err) {
      email = '';
    }

    var f = payload.fields || {};
    var avgA = parseAvg_([f.a1, f.a2, f.a3]);
    var avgB = parseAvg_([f.b1, f.b2, f.b3]);
    var invA = avgA ? (1 / avgA).toFixed(4) : '';
    var invB = avgB ? (1 / avgB).toFixed(4) : '';

    var qScore = Number(payload.quizScore || 0);
    var qMax = Number(payload.quizMax || 5);
    var qPercent = qMax > 0 ? Math.round((qScore / qMax) * 100) + '%' : '0%';
    var qDetail = payload.quizDetails || ['Kosong', 'Kosong', 'Kosong', 'Kosong', 'Kosong'];

    sheetRekap.appendRow([
      timestamp,
      email || payload.email || '-',
      String(payload.nama).trim(),
      String(payload.kelas).trim(),
      String(payload.kelompok || '-').trim(),
      String(payload.nis || '-').trim(),
      String(f.f2factor || '-'),
      qScore + '/' + qMax,
      qPercent,
      String(payload.visitedText || '-'),
      f.concept || '',
      f.f1a || '', f.f1b || '', f.f1c || '',
      f.f2a || '', f.f2b || '', f.f2c || '',
      f.f3a || '', f.f3b || '',
      f.f4a || '', f.f4b || '',
      f.f5a || '', f.f5b || '', f.f5c || '', f.f5d || '',
      f.f6a || '', f.f6b || '', f.f6c || '', f.f6d || '', f.f6e || '',
      f.e1 || '', f.e2 || '', f.e3 || ''
    ]);

    sheetExp.appendRow([
      timestamp,
      email || payload.email || '-',
      String(payload.nama).trim(),
      String(payload.kelas).trim(),
      String(payload.kelompok || '-').trim(),
      String(f.f2factor || '-'),
      f.a1 || '', f.a2 || '', f.a3 || '',
      avgA !== null ? avgA.toFixed(2) : '',
      invA,
      f.b1 || '', f.b2 || '', f.b3 || '',
      avgB !== null ? avgB.toFixed(2) : '',
      invB,
      f.f4a || '',
      f.f4b || ''
    ]);

    sheetEval.appendRow([
      timestamp,
      email || payload.email || '-',
      String(payload.nama).trim(),
      String(payload.kelas).trim(),
      String(payload.kelompok || '-').trim(),
      qDetail[0] || 'Kosong',
      qDetail[1] || 'Kosong',
      qDetail[2] || 'Kosong',
      qDetail[3] || 'Kosong',
      qDetail[4] || 'Kosong',
      qScore,
      qMax,
      f.e1 || '', f.e2 || '', f.e3 || ''
    ]);

    return {
      ok: true,
      timestamp: timestamp,
      rowNumber: sheetRekap.getLastRow(),
      message: 'Jawaban ' + payload.nama + ' berhasil tersimpan ke Google Sheet pada baris ' + sheetRekap.getLastRow() + '.'
    };
  } finally {
    lock.releaseLock();
  }
}

function muatJawabanTerakhir(nama, kelas, nis) {
  var ss = getTargetSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_CONFIG.REKAP);
  if (!sheet || sheet.getLastRow() < 2) {
    return { found: false, message: 'Belum ada data tersimpan di Google Sheet.' };
  }

  var values = sheet.getDataRange().getValues();
  var targetNama = String(nama || '').trim().toLowerCase();
  var targetKelas = String(kelas || '').trim().toLowerCase();
  var targetNis = String(nis || '').trim().toLowerCase();

  for (var i = values.length - 1; i >= 1; i--) {
    var row = values[i];
    var rowNama = String(row[2] || '').trim().toLowerCase();
    var rowKelas = String(row[3] || '').trim().toLowerCase();
    var rowNis = String(row[5] || '').trim().toLowerCase();

    var nisMatch = targetNis && rowNis === targetNis;
    var nameClassMatch = targetNama && rowNama === targetNama && (!targetKelas || rowKelas === targetKelas);

    if (nisMatch || nameClassMatch) {
      return {
        found: true,
        timestamp: row[0],
        nama: row[2],
        kelas: row[3],
        kelompok: row[4],
        nis: row[5],
        fields: {
          f2factor: row[6] === '-' ? '' : row[6],
          concept: row[10] || '',
          f1a: row[11] || '', f1b: row[12] || '', f1c: row[13] || '',
          f2a: row[14] || '', f2b: row[15] || '', f2c: row[16] || '',
          f3a: row[17] || '', f3b: row[18] || '',
          f4a: row[19] || '', f4b: row[20] || '',
          f5a: row[21] || '', f5b: row[22] || '', f5c: row[23] || '', f5d: row[24] || '',
          f6a: row[25] || '', f6b: row[26] || '', f6c: row[27] || '', f6d: row[28] || '', f6e: row[29] || '',
          e1: row[30] || '', e2: row[31] || '', e3: row[32] || ''
        }
      };
    }
  }

  return { found: false, message: 'Data atas nama/NIS tersebut belum ditemukan di Sheet.' };
}

function getStatistikKelas() {
  var ss = getTargetSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_CONFIG.REKAP);
  if (!sheet || sheet.getLastRow() < 2) {
    return { totalKiriman: 0, kirimanTerbaru: [] };
  }
  var values = sheet.getDataRange().getValues();
  var list = [];
  for (var i = values.length - 1; i >= 1 && list.length < 30; i--) {
    list.push({
      timestamp: values[i][0],
      nama: values[i][2],
      kelas: values[i][3],
      kelompok: values[i][4],
      faktor: values[i][6],
      skorKuis: values[i][7]
    });
  }
  return {
    totalKiriman: values.length - 1,
    kirimanTerbaru: list
  };
}

function tampilkanRingkasanGuru() {
  var stats = getStatistikKelas();
  SpreadsheetApp.getUi().alert(
    'Ringkasan E-Modul Laju Reaksi',
    'Total kiriman siswa tercatat: ' + stats.totalKiriman + ' entri di tab ' + SHEET_CONFIG.REKAP + '.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}
`;

const GAS_INJECTED_CSS = `
.gas-box{background:#f0f9f8;border:1px solid #b5deda;border-radius:12px;padding:14px;margin:14px 0}
.gas-box h4{margin:0 0 8px;color:#087f77;font-size:14px;text-transform:uppercase;letter-spacing:.8px}
.gas-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gas-box input{padding:8px 10px;font-size:13px}
.gas-msg{margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;display:none}
.gas-msg.ok{display:block;background:#e6f6ee;color:#0f5c3a;border:1px solid #9dd9bc}
.gas-msg.err{display:block;background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
.gas-msg.info{display:block;background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
@media(max-width:800px){.gas-grid{grid-template-columns:1fr}}
`;

const GAS_STUDENT_CARD_HTML = `
<div class="gas-box no-print" id="gasIdentityPanel">
  <h4>Identitas &amp; Sinkronisasi Google Sheet</h4>
  <div class="gas-grid">
    <div><label for="g_nama" style="margin:4px 0;font-size:12px">Nama Lengkap *</label><input id="g_nama" placeholder="Nama siswa" data-gas-id></div>
    <div><label for="g_kelas" style="margin:4px 0;font-size:12px">Kelas *</label><input id="g_kelas" placeholder="mis. XI MIPA 1" data-gas-id></div>
    <div><label for="g_kelompok" style="margin:4px 0;font-size:12px">Kelompok</label><input id="g_kelompok" placeholder="mis. Kelompok 2" data-gas-id></div>
    <div><label for="g_nis" style="margin:4px 0;font-size:12px">NIS</label><input id="g_nis" placeholder="Opsional" data-gas-id></div>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
    <button type="button" class="action" id="btnKirimSheet" onclick="kirimKeGoogleSheet()">Kirim ke Google Sheet</button>
    <button type="button" class="action secondary" id="btnMuatSheet" onclick="muatDariGoogleSheet()">Muat Jawaban Terakhir</button>
  </div>
  <div id="gasStatus" class="gas-msg" aria-live="polite"></div>
</div>
`;

const GAS_BRIDGE_SCRIPT = `
document.querySelectorAll('[data-gas-id]').forEach(function(el){
  var k='lr_'+el.id;
  if(localStorage.getItem(k)!==null) el.value=localStorage.getItem(k);
  el.addEventListener('input',function(){ localStorage.setItem(k,el.value); });
});

function setGasMsg(text, type){
  var box=document.getElementById('gasStatus');
  if(!box) return;
  box.className='gas-msg '+(type||'info');
  box.textContent=text;
}

function buildGasPayload(){
  var fields={};
  document.querySelectorAll('[data-save]').forEach(function(el){
    fields[el.id]=el.value||'';
  });
  var quizScore=0;
  var quizDetails=[];
  qs.forEach(function(x,i){
    var checked=document.querySelector('input[name=q'+i+']:checked');
    if(!checked){ quizDetails.push('Kosong'); return; }
    var val=Number(checked.value);
    var letter=String.fromCharCode(65+val);
    if(val===x.c){ quizScore++; quizDetails.push(letter+' (Benar)'); }
    else{ quizDetails.push(letter+' (Salah)'); }
  });
  return {
    nama:(document.getElementById('g_nama')&&document.getElementById('g_nama').value||'').trim(),
    kelas:(document.getElementById('g_kelas')&&document.getElementById('g_kelas').value||'').trim(),
    kelompok:(document.getElementById('g_kelompok')&&document.getElementById('g_kelompok').value||'').trim(),
    nis:(document.getElementById('g_nis')&&document.getElementById('g_nis').value||'').trim(),
    visitedText:seen.size+' dari '+pages.length,
    quizScore:quizScore,
    quizMax:qs.length,
    quizDetails:quizDetails,
    fields:fields
  };
}

function kirimKeGoogleSheet(){
  var payload=buildGasPayload();
  if(!payload.nama || !payload.kelas){
    setGasMsg('Mohon isi Nama Lengkap dan Kelas terlebih dahulu sebelum mengirim ke Google Sheet.','err');
    return;
  }
  if(!(window.google && google.script && google.script.run)){
    setGasMsg('Mode pratinjau lokal: fungsi google.script.run aktif saat file Index.html ini di-deploy di Google Apps Script.', 'info');
    return;
  }
  var btn=document.getElementById('btnKirimSheet');
  if(btn) btn.disabled=true;
  setGasMsg('Mengirim jawaban ke Google Sheet...','info');
  google.script.run
    .withSuccessHandler(function(res){
      if(btn) btn.disabled=false;
      setGasMsg((res && res.message) ? res.message : 'Berhasil tersimpan ke Google Sheet.', 'ok');
    })
    .withFailureHandler(function(err){
      if(btn) btn.disabled=false;
      setGasMsg('Gagal mengirim: '+(err && err.message ? err.message : String(err)), 'err');
    })
    .simpanJawabanSiswa(payload);
}

function muatDariGoogleSheet(){
  var nama=(document.getElementById('g_nama')&&document.getElementById('g_nama').value||'').trim();
  var kelas=(document.getElementById('g_kelas')&&document.getElementById('g_kelas').value||'').trim();
  var nis=(document.getElementById('g_nis')&&document.getElementById('g_nis').value||'').trim();
  if(!nama && !nis){
    setGasMsg('Isi Nama Lengkap atau NIS untuk memuat kiriman terakhir dari Google Sheet.','err');
    return;
  }
  if(!(window.google && google.script && google.script.run)){
    setGasMsg('Mode pratinjau lokal: fungsi google.script.run aktif saat file Index.html ini di-deploy di Google Apps Script.', 'info');
    return;
  }
  setGasMsg('Memeriksa data tersimpan di Google Sheet...','info');
  google.script.run
    .withSuccessHandler(function(res){
      if(!res || !res.found){
        setGasMsg((res && res.message) ? res.message : 'Data tidak ditemukan.', 'err');
        return;
      }
      if(res.kelompok && document.getElementById('g_kelompok')) document.getElementById('g_kelompok').value=res.kelompok;
      var fields=res.fields||{};
      Object.keys(fields).forEach(function(k){
        var el=document.getElementById(k);
        if(el){
          el.value=fields[k];
          localStorage.setItem('lr_'+k, fields[k]);
        }
      });
      setGasMsg('Data terakhir ('+res.timestamp+') berhasil dimuat dari Google Sheet.', 'ok');
    })
    .withFailureHandler(function(err){
      setGasMsg('Gagal memuat: '+(err && err.message ? err.message : String(err)), 'err');
    })
    .muatJawabanTerakhir(nama, kelas, nis);
}
`;

export function buildGasIndexHtml(originalHtml: string): string {
  if (!originalHtml) return '';

  let transformed = originalHtml;

  // 1. Inject GAS helper CSS before closing </style>
  transformed = transformed.replace('</style>', `${GAS_INJECTED_CSS}</style>`);

  // 2. Update the local-only instruction note to reflect Google Sheet integration
  transformed = transformed.replace(
    'Jawaban tersimpan <strong>di peramban/perangkat yang digunakan</strong>, bukan dikirim ke guru.',
    'Jawaban tersimpan otomatis di peramban dan dapat dikirim langsung ke <strong>Google Sheet</strong> melalui tombol Kirim ke Google Sheet.',
  );

  // 3. Inject Student Identity & Sync Panel right at the top of <main>
  transformed = transformed.replace('<main>', `<main>${GAS_STUDENT_CARD_HTML}`);

  // 4. Inject Google Apps Script client bridge before go('awal');
  transformed = transformed.replace("go('awal');", `${GAS_BRIDGE_SCRIPT}\ngo('awal');`);

  return transformed;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
