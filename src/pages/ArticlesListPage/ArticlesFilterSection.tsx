"use client";

import React from "react";
import { ArticleStatus } from "@/services/articles.service";
import { Category } from "@/services/categories.service";
import { Search, Plus, Filter } from "lucide-react";
import Link from "next/link";

interface ArticlesFilterSectionProps {
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  status: ArticleStatus | "ALL";
  onStatusChange: (status: ArticleStatus | "ALL") => void;
  categoryId: string;
  onCategoryChange: (categoryId: string) => void;
  categories: Category[];
}

export default function ArticlesFilterSection({
  search,
  onSearchChange,
  onSearchSubmit,
  status,
  onStatusChange,
  categoryId,
  onCategoryChange,
  categories,
}: ArticlesFilterSectionProps) {
  const statuses: { label: string; value: ArticleStatus | "ALL" }[] = [
    { label: "Semua Status", value: "ALL" },
    { label: "Published", value: "PUBLISHED" },
    { label: "Draft", value: "DRAFT" },
    { label: "Scheduled", value: "SCHEDULED" },
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSearchSubmit(search);
    }
  };

  return (
    <div className="space-y-3">
      {/* Baris 1: Search & Filter Status & Button Buat */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search || ""}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Cari judul artikel (Tekan Enter)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <select
            value={status || "ALL"}
            onChange={(e) =>
              onStatusChange(e.target.value as ArticleStatus | "ALL")
            }
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
          >
            {statuses.map((item) => (
              <option
                key={item.value}
                value={item.value}
                className="bg-[var(--bg-surface)] text-[var(--text-main)]"
              >
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/articles/create"
          className="py-2.5 px-4 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs shadow-[var(--primary)]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Artikel Baru</span>
        </Link>
      </div>

      {/* Baris 2: Filter Berdasarkan Kategori */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)]">
        <Filter className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
        <span className="text-xs font-semibold text-[var(--text-muted)] shrink-0">
          Kategori:
        </span>
        <select
          value={categoryId || "ALL"}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
        >
          <option value="ALL">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
