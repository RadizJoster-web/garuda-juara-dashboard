"use client";

import { ArrowLeft, Eye, Loader2, Save, UploadCloud } from "lucide-react";
import type { ArticleEditorMode, SaveState } from "@/lib/types/article";
import { SaveStatus } from "@/components/editor/SaveStatus";

interface ArticleEditorHeaderProps {
  mode: ArticleEditorMode;
  articleTitle: string;
  saveState: SaveState;
  lastSavedAt: string | null;
  isSavingDraft: boolean;
  isPublishing: boolean;
  onBack: () => void;
  onPreview: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export function ArticleEditorHeader({
  mode,
  articleTitle,
  saveState,
  lastSavedAt,
  isSavingDraft,
  isPublishing,
  onBack,
  onPreview,
  onSaveDraft,
  onPublish,
}: ArticleEditorHeaderProps) {
  const isBusy = isSavingDraft || isPublishing;

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-app)] bg-[var(--bg-surface)]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke daftar artikel"
            title="Kembali ke daftar artikel"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
              {mode === "create" ? "Artikel Baru" : "Edit Artikel"}
            </p>
            <p className="truncate text-sm font-semibold text-[var(--text-main)]">
              {articleTitle.trim() || "Tanpa judul"}
            </p>
          </div>
        </div>

        <div className="hidden md:block">
          <SaveStatus state={saveState} lastSavedAt={lastSavedAt} />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onPreview}
            aria-label="Pratinjau artikel"
            title="Pratinjau"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-app)] px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Pratinjau</span>
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isBusy}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-app)] px-3 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingDraft ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Simpan Draft</span>
          </button>
          <button
            type="button"
            onClick={onPublish}
            disabled={isBusy}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Terbitkan</span>
          </button>
        </div>
      </div>
      <div className="border-t border-[var(--border-app)] px-4 py-1.5 md:hidden">
        <SaveStatus state={saveState} lastSavedAt={lastSavedAt} />
      </div>
    </header>
  );
}
