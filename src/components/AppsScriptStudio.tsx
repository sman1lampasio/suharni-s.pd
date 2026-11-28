import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  ListChecks,
} from 'lucide-react';
import {
  CODE_GS_TEMPLATE,
  buildGasIndexHtml,
  downloadTextFile,
} from '../lib/gasGenerator';

interface AppsScriptStudioProps {
  originalHtml: string;
  loadingOriginal: boolean;
}

type StudioTab = 'code_gs' | 'index_html' | 'preview' | 'guide';

export const AppsScriptStudio: React.FC<AppsScriptStudioProps> = ({
  originalHtml,
  loadingOriginal,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('code_gs');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const gasIndexHtml = useMemo(
    () => buildGasIndexHtml(originalHtml),
    [originalHtml],
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Explanation */}
      <div className="rounded-2xl border border-[#d9e4ec] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
              Paket Siap Deploy Google Apps Script
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#132d4e]">
              Code.gs &amp; Index.html dari HTML Lampiran
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3e5871]">
              File <code className="font-mono font-semibold text-[#132d4e]">Index.html</code> di bawah dibuat langsung dari HTML lampiran asli (mempertahankan seluruh 12 halaman PjBL–STEM, 12 ikon tahap, diagram SVG, grafik <code className="font-mono">calc()</code>, scaffolding bertingkat, dan kuis formatif) lalu dilengkapi jembatan <code className="font-mono text-[#087f77]">google.script.run</code> untuk menulis dan memuat data dari <code className="font-mono font-semibold text-[#132d4e]">Code.gs</code> ke Google Sheets.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadTextFile('Code.gs', CODE_GS_TEMPLATE)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-4 py-2 text-xs font-bold text-white hover:bg-[#066963]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Code.gs
            </button>
            <button
              type="button"
              disabled={loadingOriginal || !gasIndexHtml}
              onClick={() => downloadTextFile('Index.html', gasIndexHtml, 'text/html;charset=utf-8')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#176c9b] bg-[#176c9b] px-4 py-2 text-xs font-bold text-white hover:bg-[#12577d] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Index.html
            </button>
          </div>
        </div>

        {/* Sub-Navigation */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#e7eff4] pt-4">
          <TabBtn
            active={activeTab === 'code_gs'}
            onClick={() => setActiveTab('code_gs')}
            icon={<FileCode2 className="h-4 w-4" />}
            label="1. Code.gs (Server Sheet)"
          />
          <TabBtn
            active={activeTab === 'index_html'}
            onClick={() => setActiveTab('index_html')}
            icon={<Code2 className="h-4 w-4" />}
            label="2. Index.html (GAS Web App)"
          />
          <TabBtn
            active={activeTab === 'preview'}
            onClick={() => setActiveTab('preview')}
            icon={<Eye className="h-4 w-4" />}
            label="3. Pratinjau Live Index.html"
          />
          <TabBtn
            active={activeTab === 'guide'}
            onClick={() => setActiveTab('guide')}
            icon={<ListChecks className="h-4 w-4" />}
            label="4. Panduan Deploy di Google Sheets"
          />
        </div>
      </div>

      {/* Code.gs Tab */}
      {activeTab === 'code_gs' && (
        <div className="overflow-hidden rounded-2xl border border-[#d9e4ec] bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5edf3] bg-[#f8fbfd] px-5 py-3">
            <div>
              <span className="font-mono text-sm font-bold text-[#132d4e]">Code.gs</span>
              <span className="ml-2 text-xs text-[#52657a]">
                doGet() · setupSheets() · simpanJawabanSiswa() · muatJawabanTerakhir() · LockService
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('code_gs', CODE_GS_TEMPLATE)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd9e4] bg-white px-3 py-1.5 text-xs font-semibold text-[#132d4e] hover:bg-[#f1f5f9]"
              >
                {copiedKey === 'code_gs' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Code.gs
                  </>
                )}
              </button>
            </div>
          </div>
          <pre className="max-h-[560px] overflow-auto bg-[#0f172a] p-5 font-mono text-xs leading-relaxed text-[#e2e8f0]">
            <code>{CODE_GS_TEMPLATE}</code>
          </pre>
        </div>
      )}

      {/* Index.html Tab */}
      {activeTab === 'index_html' && (
        <div className="overflow-hidden rounded-2xl border border-[#d9e4ec] bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5edf3] bg-[#f8fbfd] px-5 py-3">
            <div>
              <span className="font-mono text-sm font-bold text-[#132d4e]">Index.html</span>
              <span className="ml-2 font-mono text-xs tabular-nums text-[#52657a]">
                {loadingOriginal
                  ? 'Memuat berkas HTML lampiran...'
                  : `${(gasIndexHtml.length / 1024).toFixed(1)} KB (lengkap dengan 12 ikon base64 & google.script.run)`}
              </span>
            </div>
            <button
              type="button"
              disabled={!gasIndexHtml}
              onClick={() => handleCopy('index_html', gasIndexHtml)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd9e4] bg-white px-3 py-1.5 text-xs font-semibold text-[#132d4e] hover:bg-[#f1f5f9] disabled:opacity-50"
            >
              {copiedKey === 'index_html' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Index.html
                </>
              )}
            </button>
          </div>
          <pre className="max-h-[560px] overflow-auto bg-[#0f172a] p-5 font-mono text-xs leading-relaxed text-[#e2e8f0]">
            <code>
              {loadingOriginal
                ? 'Sedang memuat HTML lampiran...'
                : `${gasIndexHtml.slice(0, 12000)}\n\n/* ... (${Math.max(0, gasIndexHtml.length - 12000).toLocaleString('id-ID')} karakter berikutnya termasuk data URI ikon tahap — gunakan tombol Salin Index.html atau Unduh Index.html untuk mendapatkan berkas utuh) ... */`}
            </code>
          </pre>
        </div>
      )}

      {/* Live Preview Tab */}
      {activeTab === 'preview' && (
        <div className="overflow-hidden rounded-2xl border border-[#d9e4ec] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#e5edf3] bg-[#f8fbfd] px-5 py-3">
            <span className="text-xs font-semibold text-[#3e5871]">
              Pratinjau langsung berkas <code className="font-mono text-[#132d4e]">Index.html</code> hasil transformasi (panel identitas &amp; sinkronisasi sheet disisipkan di atas bagian utama)
            </span>
          </div>
          {gasIndexHtml ? (
            <iframe
              title="Pratinjau Index.html Google Apps Script"
              srcDoc={gasIndexHtml}
              className="h-[680px] w-full border-0 bg-white"
              sandbox="allow-scripts allow-forms allow-same-origin"
            />
          ) : (
            <div className="p-8 text-center text-sm text-[#52657a]">
              Memuat pratinjau HTML...
            </div>
          )}
        </div>
      )}

      {/* Deployment Guide Tab */}
      {activeTab === 'guide' && (
        <div className="rounded-2xl border border-[#d9e4ec] bg-white p-6 shadow-xs sm:p-8">
          <h3 className="font-display text-xl font-bold text-[#132d4e]">
            Langkah Menjalankan Web App di Google Sheets &amp; Apps Script
          </h3>
          <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm leading-relaxed text-[#203249]">
            <li>
              <strong>Buka atau buat Google Sheet target:</strong> Anda bisa menggunakan menu <em>Google Sheet</em> di aplikasi ini untuk membuat spreadsheet baru, atau membuka <code className="font-mono">sheets.new</code> di peramban.
            </li>
            <li>
              <strong>Buka Editor Apps Script:</strong> Di Google Sheet, klik menu{' '}
              <strong>Ekstensi (Extensions) → Apps Script</strong>.
            </li>
            <li>
              <strong>Tempel <code className="font-mono">Code.gs</code>:</strong> Hapus isi bawaan di berkas <code className="font-mono">Code.gs</code>, salin seluruh isi dari tab <em>1. Code.gs</em> di atas, lalu tempel dan simpan (<kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl+S</kbd>).
            </li>
            <li>
              <strong>Buat berkas HTML bernama <code className="font-mono">Index</code>:</strong> Klik ikon <strong>+</strong> di samping menu <em>File</em> → pilih <strong>HTML</strong> → beri nama tepat <code className="font-mono font-bold text-[#087f77]">Index</code> (tanpa perlu mengetik .html lagi karena otomatis menjadi <code className="font-mono">Index.html</code>). Salin atau unduh berkas dari tab <em>2. Index.html</em> dan tempelkan seluruh isinya, lalu simpan.
            </li>
            <li>
              <strong>Inisialisasi struktur Sheet &amp; Deploy Web App:</strong>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#3e5871]">
                <li>Pilih fungsi <code className="font-mono">setupSheets</code> di bilah atas editor Apps Script, lalu klik <strong>Jalankan (Run)</strong> dan berikan izin akses ke Google Sheet saat diminta.</li>
                <li>Klik tombol <strong>Terapkan (Deploy) → Deployment baru (New deployment)</strong> → pilih jenis <strong>Aplikasi web (Web app)</strong>.</li>
                <li>Atur <em>Jalankan sebagai (Execute as)</em>: <strong>Saya (Me)</strong> dan <em>Yang memiliki akses (Who has access)</em>: <strong>Siapa saja (Anyone)</strong> atau sesuai domain sekolah, lalu klik <strong>Terapkan</strong> dan bagikan URL Web App kepada siswa.</li>
              </ul>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
};

interface TabBtnProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabBtn: React.FC<TabBtnProps> = ({ active, onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
      active
        ? 'bg-[#dff3f1] text-[#075f59]'
        : 'border border-[#e2ebf1] bg-[#fafcfe] text-[#3e5871] hover:bg-[#eff6f8]'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
