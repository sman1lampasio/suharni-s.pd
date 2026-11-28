/**
 * =========================================================================
 * GOOGLE APPS SCRIPT WEB APP — E-MODUL LAJU REAKSI (PjBL-STEM & SCAFFOLDING)
 * Pengembang Modul Asli: Suharni (Magister Pendidikan Kimia UNY, 2026)
 * Integrasi Google Sheets + Web App Apps Script
 * =========================================================================
 * PETUNJUK DEPLOY:
 * 1. Buka Google Sheet baru -> menu Ekstensi -> Apps Script.
 * 2. Salin seluruh isi berkas ini ke dalam "Code.gs".
 * 3. Buat berkas HTML baru bernama "Index" (menjadi "Index.html"), lalu salin isi berkas code/Index.html.
 * 4. Jalankan fungsi setupSheets() sekali dari editor (atau menu E-Modul Laju Reaksi di Sheet).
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

    var timestamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Asia/Jakarta',
      'dd/MM/yyyy HH:mm:ss'
    );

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
      var fields = {
        f2factor: row[6] === '-' ? '' : row[6],
        concept: row[10] || '',
        f1a: row[11] || '', f1b: row[12] || '', f1c: row[13] || '',
        f2a: row[14] || '', f2b: row[15] || '', f2c: row[16] || '',
        f3a: row[17] || '', f3b: row[18] || '',
        f4a: row[19] || '', f4b: row[20] || '',
        f5a: row[21] || '', f5b: row[22] || '', f5c: row[23] || '', f5d: row[24] || '',
        f6a: row[25] || '', f6b: row[26] || '', f6c: row[27] || '', f6d: row[28] || '', f6e: row[29] || '',
        e1: row[30] || '', e2: row[31] || '', e3: row[32] || ''
      };

      var expSheet = ss.getSheetByName(SHEET_CONFIG.EKSPERIMEN);
      if (expSheet && expSheet.getLastRow() >= 2) {
        var expValues = expSheet.getDataRange().getValues();
        for (var j = expValues.length - 1; j >= 1; j--) {
          var erow = expValues[j];
          if (String(erow[2] || '').trim().toLowerCase() === rowNama) {
            fields.a1 = erow[6] !== '' ? String(erow[6]) : '';
            fields.a2 = erow[7] !== '' ? String(erow[7]) : '';
            fields.a3 = erow[8] !== '' ? String(erow[8]) : '';
            fields.b1 = erow[11] !== '' ? String(erow[11]) : '';
            fields.b2 = erow[12] !== '' ? String(erow[12]) : '';
            fields.b3 = erow[13] !== '' ? String(erow[13]) : '';
            break;
          }
        }
      }

      return {
        found: true,
        timestamp: row[0],
        nama: row[2],
        kelas: row[3],
        kelompok: row[4],
        nis: row[5],
        fields: fields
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
