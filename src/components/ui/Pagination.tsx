"use client";

import React from "react";
import { PaginationMeta } from "@/services/articles.service";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

export default function Pagination({ meta, onPageChange }: PaginationProps) {
  if (!meta || meta.totalPages <= 1) return null;

  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-2">
      <div className="text-xs text-[var(--text-muted)]">
        Menampilkan{" "}
        <span className="font-semibold text-[var(--text-main)]">
          {(meta.page - 1) * meta.limit + 1}
        </span>{" "}
        -{" "}
        <span className="font-semibold text-[var(--text-main)]">
          {Math.min(meta.page * meta.limit, meta.totalArticles)}
        </span>{" "}
        dari{" "}
        <span className="font-semibold text-[var(--text-main)]">
          {meta.totalArticles}
        </span>{" "}
        artikel
      </div>

      <div className="flex items-center gap-1.5">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(meta.page - 1)}
          disabled={!meta.hasPrevPage}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page Number Buttons */}
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              p === meta.page
                ? "bg-[var(--primary)] text-white shadow-xs"
                : "bg-[var(--bg-surface)] border border-[var(--border-app)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            {p}
          </button>
        ))}

        {/* Next Button */}
        <button
          onClick={() => onPageChange(meta.page + 1)}
          disabled={!meta.hasNextPage}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
