import React from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, X } from 'lucide-react';
import type { ConfirmMutationRequest } from '../types/emodul';

interface ConfirmSheetsModalProps {
  request: ConfirmMutationRequest | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmSheetsModal: React.FC<ConfirmSheetsModalProps> = ({
  request,
  busy,
  onCancel,
  onConfirm,
}) => {
  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132d4e]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#d6e2ec] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#e5edf3] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6f5f3] text-[#087f77]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 id="confirm-sheet-title" className="text-base font-bold text-[#132d4e]">
                {request.title}
              </h3>
              <p className="text-xs text-[#52657a]">Konfirmasi penulisan ke Google Sheets</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-md p-1 text-[#52657a] hover:bg-[#f1f5f9] hover:text-[#132d4e] disabled:opacity-50"
            aria-label="Tutup dialog konfirmasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 px-5 py-4 text-sm text-[#203249]">
          <p className="leading-relaxed">{request.description}</p>

          <div className="rounded-lg border border-[#d9e5ee] bg-[#f8fbfd] p-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#087f77]">
              Target Spreadsheet
            </div>
            <div className="mt-1 font-semibold text-[#132d4e]">{request.targetName}</div>
            <ul className="mt-2.5 space-y-1.5 border-t border-[#e5edf3] pt-2.5 text-xs text-[#3e5871]">
              {request.details.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087f77]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Tindakan ini akan mengubah atau menambahkan data pada Google Sheet akun Anda. Pastikan target sudah sesuai.
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#e5edf3] bg-[#f9fbfd] px-5 py-3.5 rounded-b-xl">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-[#cbd9e4] bg-white px-4 py-2 text-sm font-semibold text-[#334e68] hover:bg-[#f1f5f9] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-lg bg-[#087f77] px-4 py-2 text-sm font-semibold text-white hover:bg-[#066963] disabled:opacity-60"
          >
            {busy ? 'Memproses...' : request.actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
