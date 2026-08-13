"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { Article, Category } from "@/lib/types/article";
import { getTextStats } from "@/lib/utils/textStats";
import { ArticleContentRenderer } from "@/components/editor/ArticleContentRenderer";

interface ArticlePreviewProps {
  article: Article;
  category: Category | null;
  onClose: () => void;
}

export function ArticlePreview({ article, category, onClose }: ArticlePreviewProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const stats = getTextStats(article.content);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-6">
      <div className="flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl sm:h-[92vh]">
        <div className="flex items-center justify-between border-b border-[var(--border-app)] px-5 py-3">
          <p className="text-sm font-semibold text-[var(--text-main)]">Pratinjau Artikel</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <article className="flex-1 overflow-y-auto">
          {article.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.thumbnail.url}
              alt={article.thumbnail.alt || ""}
              className="aspect-video w-full object-cover"
            />
          )}
          <div className="mx-auto max-w-2xl px-5 py-8 sm:px-8">
            {category && (
              <span className="mb-3 inline-block rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-xs font-medium text-[var(--primary)]">
                {category.name}
              </span>
            )}
            <h1 className="text-3xl font-bold leading-tight text-[var(--text-main)] sm:text-4xl">
              {article.title || "Tanpa judul"}
            </h1>
            {article.description && (
              <p className="mt-3 text-lg text-[var(--text-muted)]">{article.description}</p>
            )}
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              {stats.words} kata · {stats.readingTimeMinutes || 1} menit baca
            </p>

            <ArticleContentRenderer
              html={article.content}
              className="prose prose-sm sm:prose-base mt-6 max-w-none text-[var(--text-main)] prose-headings:text-[var(--text-main)] prose-p:text-[var(--text-main)] prose-strong:text-[var(--text-main)] prose-blockquote:border-[var(--primary)] prose-blockquote:text-[var(--text-muted)] prose-a:text-[var(--primary)] prose-hr:border-[var(--border-app)]"
            />
          </div>
        </article>
      </div>
    </div>
  );
}
