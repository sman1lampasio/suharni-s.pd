import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  FlaskConical,
  Link2,
  RefreshCw,
  Table2,
  Wrench,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ConnectedSheetData,
  SheetSpreadsheetSummary,
} from '../types/emodul';
import { TAB_EKSPERIMEN, TAB_EVALUASI, TAB_REKAP, parseSpreadsheetId } from '../lib/googleSheets';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleSheetsPanelProps {
  user: User | null;
  hasToken: boolean;
  authLoading: boolean;
  onSignIn: () => void;
  recentSpreadsheets: SheetSpreadsheetSummary[];
  sheetData: ConnectedSheetData | null;
  sheetLoading: boolean;
  sheetError: string | null;
  onRequestCreateSheet: (title: string) => void;
  onConnectSpreadsheet: (spreadsheetId: string) => void;
  onRefreshSheet: () => void;
  onRequestInitTabs: () => void;
  onRequestSubmitCurrentWork: () => void;
}

type SheetSubTab = 'rekap' | 'eksperimen' | 'evaluasi' | 'custom';

export const GoogleSheetsPanel: React.FC<GoogleSheetsPanelProps> = ({
  user,
  hasToken,
  authLoading,
  onSignIn,
  recentSpreadsheets,
  sheetData,
  sheetLoading,
  sheetError,
  onRequestCreateSheet,
  onConnectSpreadsheet,
  onRefreshSheet,
  onRequestInitTabs,
  onRequestSubmitCurrentWork,
}) => {
  const [newTitle, setNewTitle] = useState('E-Modul Laju Reaksi — Rekap PjBL-STEM');
  const [urlInput, setUrlInput] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<SheetSubTab>('rekap');
  const [selectedRowIdx, setSelectedRowIdx] = useState<number | null>(null);

  const handleConnectInput = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseSpreadsheetId(urlInput);
    if (!id) return;
    onConnectSpreadsheet(id);
  };

  if (!user || !hasToken) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#d9e4ec] bg-white p-7 shadow-xs sm:p-9">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6f5f3] text-[#087f77]">
          <FileSpreadsheet className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#132d4e]">
          {user ? 'Sambungkan Kembali Sesi Google Sheets' : 'Hubungkan Akun Google Anda'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#3e5871]">
          {user
            ? `Anda masuk sebagai ${user.email || user.displayName}. Untuk menjaga keamanan akses Google Sheets, silakan verifikasi kembali sesi Google agar aplikasi dapat membuat spreadsheet baru, membaca data kelas, dan menyimpan jawaban E-Modul.`
            : 'Masuk dengan akun Google untuk membuat Google Sheet rekap E-Modul Laju Reaksi secara otomatis, menghubungkan spreadsheet yang sudah ada, dan memantau kiriman siswa secara langsung.'}
        </p>

        <div className="mt-5">
          <GoogleSignInButton
            onClick={onSignIn}
            disabled={authLoading}
            label={authLoading ? 'Menghubungkan...' : user ? 'Sambungkan Ulang Google' : 'Masuk dengan Google'}
          />
        </div>

        <div className="mt-6 rounded-xl border border-[#e3ecf2] bg-[#f8fbfd] p-4 text-xs leading-relaxed text-[#52657a]">
          <strong className="text-[#132d4e]">Struktur tab yang disiapkan otomatis:</strong>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>
              <code className="font-mono text-[#087f77]">{TAB_REKAP}</code> — identitas siswa, skor kuis, dan seluruh 24 jawaban uraian PjBL.
            </li>
            <li>
              <code className="font-mono text-[#087f77]">{TAB_EKSPERIMEN}</code> — data ulangan Kondisi A &amp; B, rata-rata waktu, serta indikator <span className="font-mono">1/t</span>.
            </li>
            <li>
              <code className="font-mono text-[#087f77]">{TAB_EVALUASI}</code> — rincian jawaban kuis 5 butir beserta tugas uraian kontekstual.
            </li>
          </ul>
        </div>
      </div>
    );
  }

  const missingStandardTabs = sheetData
    ? [TAB_REKAP, TAB_EKSPERIMEN, TAB_EVALUASI].filter(
        (t) => !sheetData.metadata.sheetTitles.includes(t),
      )
    : [];

  const totalSubmissions = sheetData?.rekapRows.length ?? 0;

  const avgQuizPercent = (() => {
    if (!sheetData || sheetData.rekapRows.length === 0) return '—';
    const nums = sheetData.rekapRows
      .map((r) => parseFloat(r.persentaseKuis.replace('%', '')))
      .filter((n) => Number.isFinite(n));
    if (nums.length === 0) return '—';
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    return `${avg.toFixed(0)}%`;
  })();

  const avgCondA = (() => {
    if (!sheetData || sheetData.experimentRows.length === 0) return '—';
    const nums = sheetData.experimentRows
      .map((r) => parseFloat(r.avgA))
      .filter((n) => Number.isFinite(n));
    if (nums.length === 0) return '—';
    return `${(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)} s`;
  })();

  const avgCondB = (() => {
    if (!sheetData || sheetData.experimentRows.length === 0) return '—';
    const nums = sheetData.experimentRows
      .map((r) => parseFloat(r.avgB))
      .filter((n) => Number.isFinite(n));
    if (nums.length === 0) return '—';
    return `${(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)} s`;
  })();

  return (
    <div className="space-y-6">
      {/* Top Connection Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Create New Spreadsheet Card */}
        <div className="rounded-2xl border border-[#d9e4ec] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#132d4e]">
            <FilePlus2 className="h-4 w-4 text-[#087f77]" />
            Buat Google Sheet E-Modul Baru
          </div>
          <p className="mt-1 text-xs text-[#52657a]">
            Membuat spreadsheet baru di Google Drive Anda lengkap dengan 3 tab terstruktur dan header otomatis.
          </p>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Judul Google Sheet"
              aria-label="Judul Google Sheet baru"
              className="flex-1 rounded-lg border border-[#b8cbd8] px-3 py-2 text-sm text-[#16293d] focus:border-[#087f77] focus:outline-none"
            />
            <button
              type="button"
              disabled={sheetLoading || !newTitle.trim()}
              onClick={() => onRequestCreateSheet(newTitle.trim())}
              className="shrink-0 rounded-lg bg-[#087f77] px-4 py-2 text-sm font-bold text-white hover:bg-[#066963] disabled:opacity-60"
            >
              Buat Sheet
            </button>
          </div>
        </div>

        {/* Connect Existing Spreadsheet Card */}
        <div className="rounded-2xl border border-[#d9e4ec] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#132d4e]">
            <Link2 className="h-4 w-4 text-[#176c9b]" />
            Hubungkan Spreadsheet yang Sudah Ada
          </div>
          <p className="mt-1 text-xs text-[#52657a]">
            Tempel URL atau ID Google Sheet, atau pilih dari daftar spreadsheet Anda di bawah.
          </p>
          <form onSubmit={handleConnectInput} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              aria-label="URL atau ID Google Sheet"
              className="flex-1 rounded-lg border border-[#b8cbd8] px-3 py-2 text-sm text-[#16293d] focus:border-[#087f77] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sheetLoading || !parseSpreadsheetId(urlInput)}
              className="shrink-0 rounded-lg border border-[#176c9b] bg-[#176c9b] px-4 py-2 text-sm font-bold text-white hover:bg-[#12577d] disabled:opacity-60"
            >
              Hubungkan
            </button>
          </form>
        </div>
      </div>

      {/* Recent Spreadsheets Picker */}
      {recentSpreadsheets.length > 0 && (
        <div className="rounded-2xl border border-[#d9e4ec] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#132d4e]">
              Google Sheet Terakhir yang Dibuka / Dibuat Aplikasi
            </h3>
            <span className="font-mono text-xs text-[#52657a]">
              {recentSpreadsheets.length} berkas
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentSpreadsheets.slice(0, 6).map((file) => {
              const isSelected = sheetData?.metadata.spreadsheetId === file.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => onConnectSpreadsheet(file.id)}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#087f77] bg-[#edf7f8]'
                      : 'border-[#dbe6ee] bg-[#fafcfe] hover:border-[#087f77]/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#132d4e]">
                      {file.name}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-[#52657a]">
                      {file.id}
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#087f77]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sheetError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {sheetError}
        </div>
      )}

      {/* Active Connected Sheet Live Dashboard */}
      {sheetData ? (
        <div className="space-y-5 rounded-2xl border border-[#d9e4ec] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e7eff4] pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#087f77]">
                Google Sheet Terhubung
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#132d4e]">
                {sheetData.metadata.title}
              </h2>
              <p className="mt-1 font-mono text-xs text-[#52657a]">
                ID: {sheetData.metadata.spreadsheetId} · Tab: {sheetData.metadata.sheetTitles.join(', ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {missingStandardTabs.length > 0 && (
                <button
                  type="button"
                  onClick={onRequestInitTabs}
                  disabled={sheetLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Siapkan Tab E-Modul ({missingStandardTabs.length})
                </button>
              )}
              <button
                type="button"
                onClick={onRequestSubmitCurrentWork}
                disabled={sheetLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#087f77] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#066963]"
              >
                Kirim Jawaban Saat Ini
              </button>
              <button
                type="button"
                onClick={onRefreshSheet}
                disabled={sheetLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd9e4] bg-white px-3 py-2 text-xs font-semibold text-[#164263] hover:bg-[#f4f8fb]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${sheetLoading ? 'animate-spin' : ''}`} />
                Muat Ulang
              </button>
              <a
                href={sheetData.metadata.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd9e4] bg-white px-3 py-2 text-xs font-semibold text-[#176c9b] hover:bg-[#f4f8fb]"
              >
                Buka di Google Sheets
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#e3ecf2] bg-[#f9fbfd] p-3.5">
              <div className="text-xs font-medium text-[#52657a]">Total Kiriman</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#132d4e]">
                {totalSubmissions}
              </div>
            </div>
            <div className="rounded-xl border border-[#e3ecf2] bg-[#f9fbfd] p-3.5">
              <div className="text-xs font-medium text-[#52657a]">Rata-rata Kuis</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#087f77]">
                {avgQuizPercent}
              </div>
            </div>
            <div className="rounded-xl border border-[#e3ecf2] bg-[#f9fbfd] p-3.5">
              <div className="text-xs font-medium text-[#52657a]">Rata-rata Kondisi A</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#132d4e]">
                {avgCondA}
              </div>
            </div>
            <div className="rounded-xl border border-[#e3ecf2] bg-[#f9fbfd] p-3.5">
              <div className="text-xs font-medium text-[#52657a]">Rata-rata Kondisi B</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[#176c9b]">
                {avgCondB}
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex flex-wrap gap-2 border-b border-[#e7eff4] pb-3">
            <button
              type="button"
              onClick={() => setActiveSubTab('rekap')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === 'rekap'
                  ? 'bg-[#dff3f1] text-[#075f59]'
                  : 'text-[#52657a] hover:bg-[#f1f5f9]'
              }`}
            >
              {TAB_REKAP} ({sheetData.rekapRows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('eksperimen')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === 'eksperimen'
                  ? 'bg-[#dff3f1] text-[#075f59]'
                  : 'text-[#52657a] hover:bg-[#f1f5f9]'
              }`}
            >
              {TAB_EKSPERIMEN} ({sheetData.experimentRows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('evaluasi')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === 'evaluasi'
                  ? 'bg-[#dff3f1] text-[#075f59]'
                  : 'text-[#52657a] hover:bg-[#f1f5f9]'
              }`}
            >
              {TAB_EVALUASI} ({sheetData.formativeRows.length})
            </button>
            {sheetData.customRows && (
              <button
                type="button"
                onClick={() => setActiveSubTab('custom')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeSubTab === 'custom'
                    ? 'bg-[#dff3f1] text-[#075f59]'
                    : 'text-[#52657a] hover:bg-[#f1f5f9]'
                }`}
              >
                {sheetData.activeSourceTab} ({sheetData.customRows.length})
              </button>
            )}
          </div>

          {/* Data Table Views */}
          {activeSubTab === 'rekap' && (
            <div className="space-y-4">
              {sheetData.rekapRows.length === 0 ? (
                <EmptyTableState message="Belum ada kiriman siswa pada tab Rekap_Jawaban. Gunakan tab E-Modul Interaktif untuk mengirim jawaban pertama." />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#dbe6ee]">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[#eaf3f7] text-[#132d4e]">
                      <tr>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Waktu</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Nama Siswa</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Kelas / Kel.</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Faktor Diuji</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Kuis</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Progres</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eff4] tabular-nums">
                      {sheetData.rekapRows.map((row, idx) => (
                        <React.Fragment key={`${row.rowNumber}-${idx}`}>
                          <tr className="hover:bg-[#f9fbfd]">
                            <td className="whitespace-nowrap px-3 py-2.5 text-xs text-[#52657a]">
                              {row.timestamp}
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-[#132d4e]">
                              {row.nama || '—'}
                              {row.nis ? (
                                <span className="ml-1.5 font-mono text-[11px] font-normal text-[#52657a]">
                                  ({row.nis})
                                </span>
                              ) : null}
                            </td>
                            <td className="px-3 py-2.5 text-[#3e5871]">
                              {row.kelas || '—'}
                              {row.kelompok ? ` · ${row.kelompok}` : ''}
                            </td>
                            <td className="px-3 py-2.5 text-[#203249]">{row.faktorDiuji || '—'}</td>
                            <td className="px-3 py-2.5 font-mono font-semibold text-[#087f77]">
                              {row.skorKuis || '—'} ({row.persentaseKuis || '—'})
                            </td>
                            <td className="px-3 py-2.5 font-mono text-xs text-[#3e5871]">
                              {row.bagianDikunjungi || '—'}
                            </td>
                            <td className="px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedRowIdx(selectedRowIdx === idx ? null : idx)
                                }
                                className="text-xs font-semibold text-[#176c9b] hover:underline"
                              >
                                {selectedRowIdx === idx ? 'Tutup' : 'Lihat Jawaban'}
                              </button>
                            </td>
                          </tr>
                          {selectedRowIdx === idx && (
                            <tr className="bg-[#f6fafc]">
                              <td colSpan={7} className="p-4">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  {(
                                    [
                                      ['Teori Tumbukan (concept)', row.fields.concept],
                                      ['PjBL 1 · Dekomposisi (f1a)', row.fields.f1a],
                                      ['PjBL 1 · Pertanyaan Proyek (f1b)', row.fields.f1b],
                                      ['PjBL 1 · Hipotesis (f1c)', row.fields.f1c],
                                      ['PjBL 2 · Variabel (f2a)', row.fields.f2a],
                                      ['PjBL 3 · Prosedur (f3a)', row.fields.f3a],
                                      ['PjBL 4 · Pola Data (f4a)', row.fields.f4a],
                                      ['PjBL 5 · Klaim Utama (f5a)', row.fields.f5a],
                                      ['PjBL 5 · Panduan Akhir (f5d)', row.fields.f5d],
                                      ['PjBL 6 · Refleksi STEM (f6c)', row.fields.f6c],
                                    ] as const
                                  ).map(([label, val]) => (
                                    <div
                                      key={label}
                                      className="rounded-lg border border-[#dde8ef] bg-white p-3"
                                    >
                                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#087f77]">
                                        {label}
                                      </div>
                                      <div className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#203249]">
                                        {val || '(kosong)'}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'eksperimen' && (
            <div>
              {sheetData.experimentRows.length === 0 ? (
                <EmptyTableState message="Belum ada data eksperimen Kondisi A & B pada tab Data_Eksperimen." />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#dbe6ee]">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[#eaf3f7] text-[#132d4e]">
                      <tr>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Nama / Kel.</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Faktor</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Ulangan A (s)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Rata² A</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">1/t A (s⁻¹)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Ulangan B (s)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Rata² B</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">1/t B (s⁻¹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eff4] tabular-nums">
                      {sheetData.experimentRows.map((row, idx) => (
                        <tr key={`${row.rowNumber}-${idx}`} className="hover:bg-[#f9fbfd]">
                          <td className="px-3 py-2.5 font-semibold text-[#132d4e]">
                            {row.nama}
                            <div className="text-[11px] font-normal text-[#52657a]">
                              {row.kelas} {row.kelompok ? `· ${row.kelompok}` : ''}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-[#203249]">{row.faktorDiuji}</td>
                          <td className="px-3 py-2.5 font-mono text-xs text-[#3e5871]">
                            {[row.a1, row.a2, row.a3].filter(Boolean).join(', ') || '—'}
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-[#087f77]">
                            {row.avgA || '—'}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-[#087f77]">
                            {row.invA || '—'}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-[#3e5871]">
                            {[row.b1, row.b2, row.b3].filter(Boolean).join(', ') || '—'}
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-[#176c9b]">
                            {row.avgB || '—'}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-[#176c9b]">
                            {row.invB || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'evaluasi' && (
            <div>
              {sheetData.formativeRows.length === 0 ? (
                <EmptyTableState message="Belum ada data latihan formatif pada tab Evaluasi_Formatif." />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#dbe6ee]">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[#eaf3f7] text-[#132d4e]">
                      <tr>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Nama</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Q1</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Q2</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Q3</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Q4</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Q5</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Skor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eff4] tabular-nums">
                      {sheetData.formativeRows.map((row, idx) => (
                        <tr key={`${row.rowNumber}-${idx}`} className="hover:bg-[#f9fbfd]">
                          <td className="px-3 py-2.5 font-semibold text-[#132d4e]">
                            {row.nama}
                            <div className="text-[11px] font-normal text-[#52657a]">{row.kelas}</div>
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs">{row.q1}</td>
                          <td className="px-3 py-2.5 font-mono text-xs">{row.q2}</td>
                          <td className="px-3 py-2.5 font-mono text-xs">{row.q3}</td>
                          <td className="px-3 py-2.5 font-mono text-xs">{row.q4}</td>
                          <td className="px-3 py-2.5 font-mono text-xs">{row.q5}</td>
                          <td className="px-3 py-2.5 font-mono font-bold text-[#087f77]">
                            {row.skorTotal}/{row.skorMaks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'custom' && sheetData.customHeaders && (
            <div className="overflow-x-auto rounded-xl border border-[#dbe6ee]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[#eaf3f7] text-[#132d4e]">
                  <tr>
                    {sheetData.customHeaders.map((h, i) => (
                      <th key={i} className="border-b border-[#dbe6ee] px-3 py-2 font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8eff4]">
                  {(sheetData.customRows ?? []).slice(0, 50).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {sheetData.customHeaders?.map((_, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-[#203249]">
                          {row[cIdx] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#c4d5e2] bg-white p-8 text-center">
          <Table2 className="mx-auto h-9 w-9 text-[#087f77]" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#132d4e]">
            Belum Ada Google Sheet yang Dipilih
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#52657a]">
            Buat spreadsheet baru di atas atau tempel URL Google Sheet Anda untuk mulai menyimpan dan memantau jawaban E-Modul Laju Reaksi.
          </p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              disabled={sheetLoading}
              onClick={() => onRequestCreateSheet(newTitle.trim() || 'E-Modul Laju Reaksi — Rekap PjBL-STEM')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-4 py-2 text-sm font-bold text-white hover:bg-[#066963]"
            >
              <FlaskConical className="h-4 w-4" />
              Buat Spreadsheet E-Modul Sekarang
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const EmptyTableState: React.FC<{ message: string }> = ({ message }) => (
  <div className="rounded-xl border border-dashed border-[#cfdce6] bg-[#fafcfe] px-4 py-8 text-center text-sm text-[#52657a]">
    {message}
  </div>
);
