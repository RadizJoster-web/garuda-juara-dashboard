"use client";

import React from "react";
import Link from "next/link";
import { Article, ArticleStatus } from "@/services/articles.service";
import { Edit2, Trash2, Eye, FileText } from "lucide-react";

interface ArticlesTableSectionProps {
  articles?: Article[];
  isLoading: boolean;
  onDelete: (id: string) => void;
}

const statusBadgeStyles: Record<ArticleStatus, string> = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  DRAFT: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  SCHEDULED: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  ARCHIVED: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default function ArticlesTableSection({
  articles,
  isLoading,
  onDelete,
}: ArticlesTableSectionProps) {
  if (isLoading) {
    return (
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span className="text-xs text-[var(--text-muted)]">
          Memuat daftar artikel...
        </span>
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <FileText className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
        <h3 className="text-sm font-bold text-[var(--text-main)]">
          Tidak ada artikel ditemukan
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Coba sesuaikan kata kunci atau filter pencarian Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-[var(--text-main)]">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-app)] uppercase text-[10px] font-semibold text-[var(--text-muted)] tracking-wider">
            <tr>
              <th className="px-6 py-4">Judul Artikel</th>
              <th className="px-6 py-4">Kategori</th>
              <th className="px-6 py-4">Penulis</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Pembaca</th>
              <th className="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-app)]">
            {articles.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-[var(--bg-elevated)]/50 transition-colors"
              >
                <td className="px-6 py-4 font-semibold text-[var(--text-main)] max-w-xs truncate">
                  <Link
                    href={`/articles/${item.id}/edit`}
                    className="hover:text-[var(--primary)] transition-colors"
                  >
                    {item.title}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[11px] font-medium text-[var(--text-muted)]">
                    {item.categoryName}
                  </span>
                </td>
                <td className="px-6 py-4 text-[var(--text-muted)]">
                  {item.authorName}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold tracking-wider ${statusBadgeStyles[item.status]}`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-[var(--text-main)]">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-emerald-500" />
                    {(item.views ?? 0).toLocaleString("id-ID")}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/articles/${item.id}/edit`}
                      className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                      title="Edit Artikel"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
                      title="Hapus Artikel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
