"use client";

import React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export interface UnsavedChangesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDiscard: () => void;
  onSaveDraft: () => Promise<void> | void;
  isSavingDraft?: boolean;
}

export default function UnsavedChangesModal({
  isOpen,
  onClose,
  onDiscard,
  onSaveDraft,
  isSavingDraft = false,
}: UnsavedChangesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-sm p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-yellow-500/10 text-yellow-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-base font-bold font-display text-[var(--text-main)]">
            Perubahan Belum Disimpan
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
            Anda telah mengubah isi berita ini. Apakah Anda ingin menyimpannya
            sebagai draft atau membuang perubahan?
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-[var(--border-app)]">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSavingDraft}
            className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSavingDraft && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Simpan sebagai Draft</span>
          </button>

          <button
            type="button"
            onClick={onDiscard}
            disabled={isSavingDraft}
            className="w-full py-2.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-500 text-xs font-semibold transition-colors cursor-pointer"
          >
            Buang Perubahan
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={isSavingDraft}
            className="w-full py-2.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal / Lanjut Mengedit
          </button>
        </div>
      </div>
    </div>
  );
}
