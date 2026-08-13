"use client";

import React from "react";
import Link from "next/link";
import { TrendingArticle } from "@/services/dashboard.service";
import { Eye, ArrowUpRight } from "lucide-react";

interface TrendingArticlesSectionProps {
  articles?: TrendingArticle[];
  isLoading: boolean;
}

export default function TrendingArticlesSection({
  articles,
  isLoading,
}: TrendingArticlesSectionProps) {
  if (isLoading) {
    return (
      <div className="h-80 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] animate-pulse p-6" />
    );
  }

  return (
    <div className="p-5 md:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold font-display text-[var(--text-main)]">
              Artikel Populer
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Top 5 artikel paling banyak dibaca
            </p>
          </div>
          <Link
            href="/articles"
            className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-0.5"
          >
            Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {articles?.map((article, index) => {
            const viewCount = typeof article.views === "number" ? article.views : 0;

            return (
              <div
                key={article.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] hover:border-[var(--primary)]/30 transition-all"
              >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] font-bold text-xs flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-[var(--text-main)] truncate hover:text-[var(--primary)] transition-colors">
                    <Link href={`/articles/${article.id}/edit`}>
                      {article.title}
                    </Link>
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] mt-1">
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-app)] font-medium">
                      {article.categoryName}
                    </span>
                    <span>• {article.authorName}</span>
                  </div>
                </div>
              </div>

                <div className="flex items-center gap-1 text-xs font-bold text-[var(--text-main)] shrink-0 bg-[var(--bg-surface)] px-2.5 py-1 rounded-lg border border-[var(--border-app)]">
                  <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{viewCount.toLocaleString("id-ID")}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
