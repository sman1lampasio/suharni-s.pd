import type {
  ConnectedSheetData,
  EModulAnswers,
  ExperimentMetrics,
  QuizAnswerMap,
  SheetExperimentRow,
  SheetFormativeRow,
  SheetSpreadsheetSummary,
  SheetSubmissionRow,
  SpreadsheetMetadata,
  StudentIdentity,
} from '../types/emodul';
import { QUIZ_QUESTIONS } from './emodulData';

export class GoogleApiAuthError extends Error {
  constructor(message = 'Sesi akses Google Sheets telah kedaluwarsa. Silakan sambungkan kembali akun Google Anda.') {
    super(message);
    this.name = 'GoogleApiAuthError';
  }
}

export const TAB_REKAP = 'Rekap_Jawaban';
export const TAB_EKSPERIMEN = 'Data_Eksperimen';
export const TAB_EVALUASI = 'Evaluasi_Formatif';

export const HEADERS_REKAP = [
  'Timestamp',
  'Email_Akun',
  'Nama_Siswa',
  'Kelas',
  'Kelompok',
  'NIS',
  'Faktor_Diuji',
  'Skor_Kuis',
  'Persentase_Kuis',
  'Bagian_Dikunjungi',
  'concept',
  'f1a',
  'f1b',
  'f1c',
  'f2a',
  'f2b',
  'f2c',
  'f3a',
  'f3b',
  'f4a',
  'f4b',
  'f5a',
  'f5b',
  'f5c',
  'f5d',
  'f6a',
  'f6b',
  'f6c',
  'f6d',
  'f6e',
  'e1',
  'e2',
  'e3',
] as const;

export const HEADERS_EKSPERIMEN = [
  'Timestamp',
  'Email_Akun',
  'Nama_Siswa',
  'Kelas',
  'Kelompok',
  'Faktor_Diuji',
  'A1_s',
  'A2_s',
  'A3_s',
  'Rata2_A_s',
  'Indikator_1_per_t_A',
  'B1_s',
  'B2_s',
  'B3_s',
  'Rata2_B_s',
  'Indikator_1_per_t_B',
  'Catatan_Pola_f4a',
  'Catatan_Kendala_f4b',
] as const;

export const HEADERS_EVALUASI = [
  'Timestamp',
  'Email_Akun',
  'Nama_Siswa',
  'Kelas',
  'Kelompok',
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  'Q5',
  'Skor_Total',
  'Skor_Maks',
  'Uraian_e1',
  'Uraian_e2',
  'Uraian_e3',
] as const;

export function parseSpreadsheetId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
}

async function googleFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new GoogleApiAuthError();
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      if (errBody?.error?.message) {
        detail = errBody.error.message;
      }
    } catch {
      // Ignore parse failure
    }
    throw new Error(`Permintaan Google API gagal: ${detail}`);
  }

  return (await res.json()) as T;
}

export async function listAppSpreadsheets(token: string): Promise<SheetSpreadsheetSummary[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
  );
  const fields = encodeURIComponent('files(id,name,webViewLink,modifiedTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime desc&pageSize=20`;

  const data = await googleFetch<{ files?: SheetSpreadsheetSummary[] }>(url, token);
  return data.files ?? [];
}

export async function getSpreadsheetMetadata(
  token: string,
  spreadsheetId: string,
): Promise<SpreadsheetMetadata> {
  const fields = encodeURIComponent(
    'spreadsheetId,properties.title,spreadsheetUrl,sheets.properties(sheetId,title)',
  );
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${fields}`;
  const raw = await googleFetch<{
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(url, token);

  return {
    spreadsheetId: raw.spreadsheetId,
    title: raw.properties?.title ?? 'Spreadsheet Tanpa Judul',
    spreadsheetUrl:
      raw.spreadsheetUrl ?? `https://docs.google.com/spreadsheets/d/${raw.spreadsheetId}/edit`,
    sheetTitles: (raw.sheets ?? [])
      .map((s) => s.properties?.title ?? '')
      .filter(Boolean),
  };
}

export async function createEModulSpreadsheet(
  token: string,
  title: string,
): Promise<SpreadsheetMetadata> {
  const body = {
    properties: {
      title: title.trim() || 'E-Modul Laju Reaksi — Rekap PjBL-STEM',
      locale: 'id_ID',
    },
    sheets: [
      { properties: { title: TAB_REKAP, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: TAB_EKSPERIMEN, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: TAB_EVALUASI, gridProperties: { frozenRowCount: 1 } } },
    ],
  };

  const created = await googleFetch<{
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>('https://sheets.googleapis.com/v4/spreadsheets', token, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  const sheetIds = (created.sheets ?? [])
    .map((s) => s.properties?.sheetId)
    .filter((id): id is number => typeof id === 'number');

  await writeHeaderRows(token, created.spreadsheetId, [TAB_REKAP, TAB_EKSPERIMEN, TAB_EVALUASI]);
  if (sheetIds.length > 0) {
    await formatHeaderRows(token, created.spreadsheetId, sheetIds);
  }

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title ?? title,
    spreadsheetUrl:
      created.spreadsheetUrl ?? `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    sheetTitles: [TAB_REKAP, TAB_EKSPERIMEN, TAB_EVALUASI],
  };
}

async function writeHeaderRows(
  token: string,
  spreadsheetId: string,
  tabsToWrite: string[],
): Promise<void> {
  const data: Array<{ range: string; values: string[][] }> = [];
  if (tabsToWrite.includes(TAB_REKAP)) {
    data.push({ range: `${TAB_REKAP}!A1`, values: [[...HEADERS_REKAP]] });
  }
  if (tabsToWrite.includes(TAB_EKSPERIMEN)) {
    data.push({ range: `${TAB_EKSPERIMEN}!A1`, values: [[...HEADERS_EKSPERIMEN]] });
  }
  if (tabsToWrite.includes(TAB_EVALUASI)) {
    data.push({ range: `${TAB_EVALUASI}!A1`, values: [[...HEADERS_EVALUASI]] });
  }
  if (data.length === 0) return;

  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'RAW',
        data,
      }),
    },
  );
}

async function formatHeaderRows(
  token: string,
  spreadsheetId: string,
  sheetIds: number[],
): Promise<void> {
  const requests = sheetIds.map((sheetId) => ({
    repeatCell: {
      range: {
        sheetId,
        startRowIndex: 0,
        endRowIndex: 1,
      },
      cell: {
        userEnteredFormat: {
          backgroundColor: { red: 0.031, green: 0.498, blue: 0.467 },
          textFormat: {
            foregroundColor: { red: 1, green: 1, blue: 1 },
            bold: true,
            fontSize: 10,
          },
        },
      },
      fields: 'userEnteredFormat(backgroundColor,textFormat)',
    },
  }));

  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ requests }),
    },
  );
}

export async function ensureEModulTabs(
  token: string,
  spreadsheetId: string,
): Promise<SpreadsheetMetadata> {
  const meta = await getSpreadsheetMetadata(token, spreadsheetId);
  const existing = new Set(meta.sheetTitles);
  const needed = [TAB_REKAP, TAB_EKSPERIMEN, TAB_EVALUASI].filter((t) => !existing.has(t));

  if (needed.length > 0) {
    const addRequests = needed.map((title) => ({
      addSheet: {
        properties: {
          title,
          gridProperties: { frozenRowCount: 1 },
        },
      },
    }));

    const batchRes = await googleFetch<{
      replies?: Array<{ addSheet?: { properties?: { sheetId?: number } } }>;
    }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ requests: addRequests }),
      },
    );

    const newIds = (batchRes.replies ?? [])
      .map((r) => r.addSheet?.properties?.sheetId)
      .filter((id): id is number => typeof id === 'number');

    await writeHeaderRows(token, spreadsheetId, needed);
    if (newIds.length > 0) {
      await formatHeaderRows(token, spreadsheetId, newIds);
    }
  }

  return getSpreadsheetMetadata(token, spreadsheetId);
}

function escapeTabRange(tabName: string, range: string): string {
  const safe = tabName.replace(/'/g, "''");
  return `'${safe}'!${range}`;
}

export async function appendStudentSubmission(
  token: string,
  spreadsheetId: string,
  params: {
    userEmail: string;
    identity: StudentIdentity;
    answers: EModulAnswers;
    metrics: ExperimentMetrics;
    quizAnswers: QuizAnswerMap;
    visitedCount: number;
    totalPages: number;
  },
): Promise<{ timestamp: string; quizScore: number }> {
  const meta = await ensureEModulTabs(token, spreadsheetId);
  if (!meta.sheetTitles.includes(TAB_REKAP)) {
    throw new Error(`Tab ${TAB_REKAP} tidak ditemukan dan gagal dibuat.`);
  }

  const timestamp = new Date().toLocaleString('id-ID', {
    dateStyle: 'short',
    timeStyle: 'medium',
  });

  let quizScore = 0;
  const quizStatuses = QUIZ_QUESTIONS.map((q, idx) => {
    const chosen = params.quizAnswers[idx];
    if (chosen === undefined) return 'Kosong';
    const letter = String.fromCharCode(65 + chosen);
    if (chosen === q.c) {
      quizScore += 1;
      return `${letter} (Benar)`;
    }
    return `${letter} (Salah)`;
  });

  const quizPercent = `${Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}%`;
  const visitedText = `${params.visitedCount}/${params.totalPages}`;

  const rekapRow = [
    timestamp,
    params.userEmail,
    params.identity.nama.trim(),
    params.identity.kelas.trim(),
    params.identity.kelompok.trim(),
    params.identity.nis.trim(),
    params.answers.f2factor || '-',
    `${quizScore}/${QUIZ_QUESTIONS.length}`,
    quizPercent,
    visitedText,
    params.answers.concept,
    params.answers.f1a,
    params.answers.f1b,
    params.answers.f1c,
    params.answers.f2a,
    params.answers.f2b,
    params.answers.f2c,
    params.answers.f3a,
    params.answers.f3b,
    params.answers.f4a,
    params.answers.f4b,
    params.answers.f5a,
    params.answers.f5b,
    params.answers.f5c,
    params.answers.f5d,
    params.answers.f6a,
    params.answers.f6b,
    params.answers.f6c,
    params.answers.f6d,
    params.answers.f6e,
    params.answers.e1,
    params.answers.e2,
    params.answers.e3,
  ];

  const expRow = [
    timestamp,
    params.userEmail,
    params.identity.nama.trim(),
    params.identity.kelas.trim(),
    params.identity.kelompok.trim(),
    params.answers.f2factor || '-',
    params.answers.a1,
    params.answers.a2,
    params.answers.a3,
    params.metrics.avgA !== null ? params.metrics.avgA.toFixed(2) : '',
    params.metrics.invA !== null ? params.metrics.invA.toFixed(4) : '',
    params.answers.b1,
    params.answers.b2,
    params.answers.b3,
    params.metrics.avgB !== null ? params.metrics.avgB.toFixed(2) : '',
    params.metrics.invB !== null ? params.metrics.invB.toFixed(4) : '',
    params.answers.f4a,
    params.answers.f4b,
  ];

  const evalRow = [
    timestamp,
    params.userEmail,
    params.identity.nama.trim(),
    params.identity.kelas.trim(),
    params.identity.kelompok.trim(),
    ...quizStatuses,
    String(quizScore),
    String(QUIZ_QUESTIONS.length),
    params.answers.e1,
    params.answers.e2,
    params.answers.e3,
  ];

  const appendTab = async (tab: string, row: string[]) => {
    const range = encodeURIComponent(escapeTabRange(tab, 'A1'));
    await googleFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ values: [row] }),
      },
    );
  };

  await Promise.all([
    appendTab(TAB_REKAP, rekapRow),
    appendTab(TAB_EKSPERIMEN, expRow),
    appendTab(TAB_EVALUASI, evalRow),
  ]);

  return { timestamp, quizScore };
}

export async function readSpreadsheetRecords(
  token: string,
  spreadsheetId: string,
): Promise<ConnectedSheetData> {
  const metadata = await getSpreadsheetMetadata(token, spreadsheetId);
  const tabs = new Set(metadata.sheetTitles);

  const readTabValues = async (tabName: string): Promise<string[][]> => {
    if (!tabs.has(tabName)) return [];
    const range = encodeURIComponent(escapeTabRange(tabName, 'A1:AG500'));
    const res = await googleFetch<{ values?: string[][] }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}`,
      token,
    );
    return res.values ?? [];
  };

  const hasStandardTabs =
    tabs.has(TAB_REKAP) || tabs.has(TAB_EKSPERIMEN) || tabs.has(TAB_EVALUASI);

  if (!hasStandardTabs && metadata.sheetTitles.length > 0) {
    const fallbackTab = metadata.sheetTitles[0];
    const values = await readTabValues(fallbackTab);
    return {
      metadata,
      rekapRows: [],
      experimentRows: [],
      formativeRows: [],
      customHeaders: values[0] ?? [],
      customRows: values.slice(1),
      activeSourceTab: fallbackTab,
    };
  }

  const [rekapRaw, expRaw, evalRaw] = await Promise.all([
    readTabValues(TAB_REKAP),
    readTabValues(TAB_EKSPERIMEN),
    readTabValues(TAB_EVALUASI),
  ]);

  const rekapRows: SheetSubmissionRow[] = rekapRaw.slice(1).map((r, idx) => ({
    rowNumber: idx + 2,
    timestamp: r[0] ?? '',
    email: r[1] ?? '',
    nama: r[2] ?? '',
    kelas: r[3] ?? '',
    kelompok: r[4] ?? '',
    nis: r[5] ?? '',
    faktorDiuji: r[6] ?? '',
    skorKuis: r[7] ?? '',
    persentaseKuis: r[8] ?? '',
    bagianDikunjungi: r[9] ?? '',
    fields: {
      concept: r[10] ?? '',
      f1a: r[11] ?? '',
      f1b: r[12] ?? '',
      f1c: r[13] ?? '',
      f2a: r[14] ?? '',
      f2b: r[15] ?? '',
      f2c: r[16] ?? '',
      f3a: r[17] ?? '',
      f3b: r[18] ?? '',
      f4a: r[19] ?? '',
      f4b: r[20] ?? '',
      f5a: r[21] ?? '',
      f5b: r[22] ?? '',
      f5c: r[23] ?? '',
      f5d: r[24] ?? '',
      f6a: r[25] ?? '',
      f6b: r[26] ?? '',
      f6c: r[27] ?? '',
      f6d: r[28] ?? '',
      f6e: r[29] ?? '',
      e1: r[30] ?? '',
      e2: r[31] ?? '',
      e3: r[32] ?? '',
    },
  }));

  const experimentRows: SheetExperimentRow[] = expRaw.slice(1).map((r, idx) => ({
    rowNumber: idx + 2,
    timestamp: r[0] ?? '',
    email: r[1] ?? '',
    nama: r[2] ?? '',
    kelas: r[3] ?? '',
    kelompok: r[4] ?? '',
    faktorDiuji: r[5] ?? '',
    a1: r[6] ?? '',
    a2: r[7] ?? '',
    a3: r[8] ?? '',
    avgA: r[9] ?? '',
    invA: r[10] ?? '',
    b1: r[11] ?? '',
    b2: r[12] ?? '',
    b3: r[13] ?? '',
    avgB: r[14] ?? '',
    invB: r[15] ?? '',
    pola: r[16] ?? '',
    kendala: r[17] ?? '',
  }));

  const formativeRows: SheetFormativeRow[] = evalRaw.slice(1).map((r, idx) => ({
    rowNumber: idx + 2,
    timestamp: r[0] ?? '',
    email: r[1] ?? '',
    nama: r[2] ?? '',
    kelas: r[3] ?? '',
    kelompok: r[4] ?? '',
    q1: r[5] ?? '',
    q2: r[6] ?? '',
    q3: r[7] ?? '',
    q4: r[8] ?? '',
    q5: r[9] ?? '',
    skorTotal: r[10] ?? '',
    skorMaks: r[11] ?? '',
    e1: r[12] ?? '',
    e2: r[13] ?? '',
    e3: r[14] ?? '',
  }));

  return {
    metadata,
    rekapRows: rekapRows.reverse(),
    experimentRows: experimentRows.reverse(),
    formativeRows: formativeRows.reverse(),
    activeSourceTab: TAB_REKAP,
  };
}
