"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Save, UploadCloud, X } from "lucide-react";
import type { Article, ArticleEditorMode, Category } from "@/lib/types/article";
import { useArticleEditor } from "@/hooks/useArticleEditor";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { ArticleEditorHeader } from "@/components/editor/ArticleEditorHeader";
import { DocumentEditor } from "@/components/editor/DocumentEditor";
import { ArticleMetadataSidebar } from "@/components/editor/ArticleMetadataSidebar";
import { ArticlePreview } from "@/components/editor/ArticlePreview";
import { UnsavedChangesModal } from "@/components/editor/UnsavedChangesModal";

interface ArticleEditorPageProps {
  mode: ArticleEditorMode;
  initialArticle?: Article | null;
  isLoadingInitial?: boolean;
  categories: Category[];
  categoriesLoading?: boolean;
  onNavigateBack: () => void;
}

export function ArticleEditorPage({
  mode,
  initialArticle,
  isLoadingInitial = false,
  categories,
  categoriesLoading = false,
  onNavigateBack,
}: ArticleEditorPageProps) {
  const {
    article,
    update,
    errors,
    isDirty,
    saveState,
    lastSavedAt,
    isSavingDraft,
    isPublishing,
    publishFeedback,
    clearPublishFeedback,
    handleSaveDraft,
    handlePublish,
  } = useArticleEditor({ mode, initialArticle, isLoadingInitial });

  const { isModalOpen, guardedNavigate, confirmNavigation, cancelNavigation } = useUnsavedChangesGuard(isDirty);
  const [showPreview, setShowPreview] = useState(false);

  const selectedCategory = categories.find((c) => c.id === article.categoryId) ?? null;

  if (isLoadingInitial) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Memuat artikel...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 lg:pb-0">
      <ArticleEditorHeader
        mode={mode}
        articleTitle={article.title}
        saveState={saveState}
        lastSavedAt={lastSavedAt}
        isSavingDraft={isSavingDraft}
        isPublishing={isPublishing}
        onBack={() => guardedNavigate(onNavigateBack)}
        onPreview={() => setShowPreview(true)}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />

      {publishFeedback && (
        <div
          role="status"
          className={`mx-auto mt-4 flex max-w-6xl items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            publishFeedback === "success"
              ? "border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          <span className="flex items-center gap-2">
            {publishFeedback === "success" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <X className="h-4 w-4" aria-hidden="true" />
            )}
            {publishFeedback === "success"
              ? "Artikel berhasil diterbitkan."
              : "Gagal menerbitkan artikel. Periksa koneksi lalu coba lagi."}
          </span>
          <button
            type="button"
            onClick={clearPublishFeedback}
            aria-label="Tutup notifikasi"
            className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-[var(--border-app)] bg-[var(--bg-surface)] p-5 sm:p-8">
          <DocumentEditor article={article} errors={errors} onUpdate={update} />
        </div>

        <aside className="lg:sticky lg:top-[88px] lg:self-start">
          <ArticleMetadataSidebar
            article={article}
            categories={categories}
            categoriesLoading={categoriesLoading}
            errors={errors}
            onUpdate={update}
          />
        </aside>
      </main>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-[var(--border-app)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={isSavingDraft || isPublishing}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-app)] py-2.5 text-sm font-medium text-[var(--text-main)] disabled:opacity-50"
        >
          {isSavingDraft ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          Draft
        </button>
        <button
          type="button"
          onClick={handlePublish}
          disabled={isSavingDraft || isPublishing}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
          Terbitkan
        </button>
      </div>

      {showPreview && (
        <ArticlePreview article={article} category={selectedCategory} onClose={() => setShowPreview(false)} />
      )}

      {isModalOpen && (
        <UnsavedChangesModal
          onSaveDraft={async () => {
            const ok = await handleSaveDraft();
            if (ok) confirmNavigation();
          }}
          onDiscard={confirmNavigation}
          onContinueEditing={cancelNavigation}
        />
      )}
    </div>
  );
}
