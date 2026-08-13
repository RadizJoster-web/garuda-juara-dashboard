"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertTriangle } from "lucide-react";

interface UnsavedChangesModalProps {
  onSaveDraft: () => void | Promise<void>;
  onDiscard: () => void;
  onContinueEditing: () => void;
}

export function UnsavedChangesModal({ onSaveDraft, onDiscard, onContinueEditing }: UnsavedChangesModalProps) {
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onContinueEditing();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onContinueEditing, isSaving]);

  async function handleSaveDraft() {
    setIsSaving(true);
    try {
      await onSaveDraft();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
            <AlertTriangle className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-[var(--text-main)]">Perubahan belum disimpan</h2>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Anda memiliki perubahan yang belum disimpan. Simpan sebagai draft agar tidak hilang, atau buang
          perubahan untuk keluar tanpa menyimpan.
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            Simpan sebagai Draft
          </button>
          <button
            type="button"
            onClick={onDiscard}
            disabled={isSaving}
            className="rounded-xl border border-[var(--border-app)] px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buang Perubahan
          </button>
          <button
            type="button"
            onClick={onContinueEditing}
            disabled={isSaving}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Lanjutkan Menulis
          </button>
        </div>
      </div>
    </div>
  );
}
