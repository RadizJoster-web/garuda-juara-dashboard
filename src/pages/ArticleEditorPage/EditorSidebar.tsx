"use client";

import React, { useEffect, useState } from "react";
import ImageUploader from "./ImageUploader";
import { categoriesService, Category } from "@/services/categories.service";
import { ArticleStatus } from "@/services/articles.service";
import { Settings2, Tag } from "lucide-react";

interface EditorSidebarProps {
  thumbnail: string;
  setThumbnail: (val: string) => void;
  categoryId: string;
  setCategoryId: (val: string) => void;
  status: ArticleStatus;
}

export default function EditorSidebar({
  thumbnail,
  setThumbnail,
  categoryId,
  setCategoryId,
  status,
}: EditorSidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesService.getCategories();
        setCategories(response.data || []);
      } catch (error) {
        console.error("Gagal memuat kategori:", error);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-sm space-y-6">
      <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-app)] font-bold text-sm text-[var(--text-main)]">
        <Settings2 className="w-4 h-4 text-[var(--primary)]" />
        <span>Metadata & Pengaturan</span>
      </div>

      {/* Status Badge Ringkas */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-app)]">
        <span className="text-xs font-semibold text-[var(--text-muted)]">
          Status Berita
        </span>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
            status === "PUBLISHED"
              ? "bg-green-500/10 text-green-600 dark:text-green-400"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
          }`}
        >
          {status === "PUBLISHED" ? "Published" : "Draft"}
        </span>
      </div>

      {/* Pemilihan Kategori */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1">
          <Tag className="w-3 h-3" />
          <span>Kategori Berita</span>
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          disabled={loadingCategories}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] font-medium focus:outline-none focus:border-[var(--primary)] cursor-pointer"
        >
          <option value="">-- Pilih Kategori --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Image Uploader */}
      <ImageUploader value={thumbnail} onChange={setThumbnail} />
    </div>
  );
}
