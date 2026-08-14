"use client";

import React from "react";
import { ArrowLeft, Save, Send, Loader2 } from "lucide-react";

interface EditorHeaderProps {
  mode: "create" | "edit";
  hasUnsavedChanges: boolean;
  isSubmitting: boolean;
  onBack: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export default function EditorHeader({
  mode,
  hasUnsavedChanges,
  isSubmitting,
  onBack,
  onSaveDraft,
  onPublish,
}: EditorHeaderProps) {
  return (
    <div className="sticky top-0 z-40 bg-[var(--bg-surface)]/80 backdrop-blur-md border-b border-[var(--border-app)] px-4 py-3.5 mb-6 rounded-3xl ">
      <div className="mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-[var(--text-main)]">
              {mode === "edit" ? "Edit Artikel" : "Tulis Artikel Baru"}
            </h1>
            {hasUnsavedChanges && (
              <span className="text-[10px] font-medium text-amber-500">
                • Perubahan belum disimpan
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl border border-[var(--border-app)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-main)] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Simpan Draft</span>
          </button>

          <button
            type="button"
            onClick={onPublish}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Publish Artikel</span>
          </button>
        </div>
      </div>
    </div>
  );
}
