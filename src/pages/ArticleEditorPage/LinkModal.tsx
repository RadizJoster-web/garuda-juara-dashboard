"use client";

import React, { useState, useEffect } from "react";
import { X, Link as LinkIcon } from "lucide-react";

interface LinkModalProps {
  isOpen: boolean;
  initialUrl?: string;
  onClose: () => void;
  onApply: (url: string, label?: string) => void;
}

export default function LinkModal({
  isOpen,
  initialUrl = "",
  onClose,
  onApply,
}: LinkModalProps) {
  const [url, setUrl] = useState(initialUrl);
  const [label, setLabel] = useState("");

  useEffect(() => {
    setUrl(initialUrl);
  }, [initialUrl]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onApply(url.trim(), label.trim());
      setUrl("");
      setLabel("");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-app)]">
          <div className="flex items-center gap-2 text-[var(--text-main)] font-bold text-sm">
            <LinkIcon className="w-4 h-4 text-[var(--primary)]" />
            <span>Sisipkan URL Link</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-1">
              URL Tautan
            </label>
            <input
              type="url"
              required
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-1">
              Teks Label (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Klik Disini"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold"
            >
              Terapkan Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
    