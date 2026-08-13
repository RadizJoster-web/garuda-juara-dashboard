"use client";

import React, { useState, useEffect } from "react";
import { Category, CategoryPayload } from "@/services/categories.service";
import { X, Loader2 } from "lucide-react";

interface CategoryModalProps {
  isOpen: boolean;
  category?: Category | null;
  onClose: () => void;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
}

const slugify = (text: string) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export default function CategoryModal({
  isOpen,
  category,
  onClose,
  onSubmit,
}: CategoryModalProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (category) {
      setName(category.name ?? "");
      setSlug(category.slug ?? "");
      setDescription(category.description ?? "");
    } else {
      setName("");
      setSlug("");
      setDescription("");
    }
  }, [category, isOpen]);

  // Otomatis update slug saat nama diketik (berlaku untuk Tambah Baru & Edit)
  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalSlug = slug.trim() ? slugify(slug) : slugify(name);

    setIsSubmitting(true);
    try {
      await onSubmit({
        name,
        slug: finalSlug,
        description,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-app)]">
          <h3 className="text-base font-bold font-display text-[var(--text-main)]">
            {category ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Nama Kategori
            </label>
            <input
              type="text"
              required
              value={name || ""}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Contoh: Sepak Bola Nasional"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Slug URL
            </label>
            <input
              type="text"
              required
              value={slug || ""}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="sepak-bola-nasional"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] font-mono text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Dibuat otomatis dari nama kategori untuk jalur URL.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Deskripsi
            </label>
            <textarea
              rows={3}
              value={description || ""}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi ringkas seputar kategori ini..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-app)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Simpan Kategori</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
  