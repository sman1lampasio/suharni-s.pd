export type EModulPageId =
  | 'awal'
  | 'tujuan'
  | 'materi'
  | 'proyek'
  | 'fase1'
  | 'fase2'
  | 'fase3'
  | 'fase4'
  | 'fase5'
  | 'fase6'
  | 'evaluasi'
  | 'penutup'
  | 'simulasi'
  | 'vidio';

export type EModulFieldKey =
  | 'concept'
  | 'f1a'
  | 'f1b'
  | 'f1c'
  | 'f2factor'
  | 'f2a'
  | 'f2b'
  | 'f2c'
  | 'f3a'
  | 'f3b'
  | 'a1'
  | 'a2'
  | 'a3'
  | 'b1'
  | 'b2'
  | 'b3'
  | 'f4a'
  | 'f4b'
  | 'f5a'
  | 'f5b'
  | 'f5c'
  | 'f5d'
  | 'f6a'
  | 'f6b'
  | 'f6c'
  | 'f6d'
  | 'f6e'
  | 'e1'
  | 'e2'
  | 'e3';

export type EModulAnswers = Record<EModulFieldKey, string>;

export type QuizAnswerMap = Record<number, number>;

export interface StudentIdentity {
  nama: string;
  kelas: string;
  kelompok: string;
  nis: string;
}

export interface ExperimentMetrics {
  aVals: number[];
  bVals: number[];
  avgA: number | null;
  avgB: number | null;
  invA: number | null;
  invB: number | null;
}

export interface QuizQuestion {
  q: string;
  a: string[];
  c: number;
  why: string;
}

export interface EModulPageMeta {
  id: EModulPageId;
  title: string;
  eyebrow: string;
}

export interface SheetSpreadsheetSummary {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

export interface SheetSubmissionRow {
  rowNumber: number;
  timestamp: string;
  email: string;
  nama: string;
  kelas: string;
  kelompok: string;
  nis: string;
  faktorDiuji: string;
  skorKuis: string;
  persentaseKuis: string;
  bagianDikunjungi: string;
  fields: Partial<Record<EModulFieldKey, string>>;
}

export interface SheetExperimentRow {
  rowNumber: number;
  timestamp: string;
  email: string;
  nama: string;
  kelas: string;
  kelompok: string;
  faktorDiuji: string;
  a1: string;
  a2: string;
  a3: string;
  avgA: string;
  invA: string;
  b1: string;
  b2: string;
  b3: string;
  avgB: string;
  invB: string;
  pola: string;
  kendala: string;
}

export interface SheetFormativeRow {
  rowNumber: number;
  timestamp: string;
  email: string;
  nama: string;
  kelas: string;
  kelompok: string;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  skorTotal: string;
  skorMaks: string;
  e1: string;
  e2: string;
  e3: string;
}

export interface ConnectedSheetData {
  metadata: SpreadsheetMetadata;
  rekapRows: SheetSubmissionRow[];
  experimentRows: SheetExperimentRow[];
  formativeRows: SheetFormativeRow[];
  customHeaders?: string[];
  customRows?: string[][];
  activeSourceTab: string;
}

export interface ConfirmMutationRequest {
  title: string;
  description: string;
  targetName: string;
  actionLabel: string;
  details: string[];
  onConfirm: () => Promise<void>;
}
