"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

interface ImageEmbedModalProps {
  onCancel: () => void;
  onSubmit: (src: string, alt: string) => void;
}

export function ImageEmbedModal({ onCancel, onSubmit }: ImageEmbedModalProps) {
  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const [errors, setErrors] = useState<{ src?: string; alt?: string }>({});

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: { src?: string; alt?: string } = {};
    if (!src.trim()) nextErrors.src = "Masukkan URL gambar atau pilih dari media.";
    if (!alt.trim()) nextErrors.alt = "Teks alternatif (ALT) wajib diisi untuk aksesibilitas.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSubmit(src.trim(), alt.trim());
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-main)]">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Sisipkan Gambar
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="img-src" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              URL Gambar / Sumber Media
            </label>
            <input
              id="img-src"
              type="text"
              autoFocus
              value={src}
              onChange={(e) => {
                setSrc(e.target.value);
                setErrors((p) => ({ ...p, src: undefined }));
              }}
              placeholder="https://cdn.garudajuara.id/media/..."
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            />
            {errors.src && <p className="mt-1.5 text-xs text-red-500">{errors.src}</p>}
          </div>

          <div>
            <label htmlFor="img-alt" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Teks Alternatif (ALT)
            </label>
            <input
              id="img-alt"
              type="text"
              value={alt}
              onChange={(e) => {
                setAlt(e.target.value);
                setErrors((p) => ({ ...p, alt: undefined }));
              }}
              placeholder="Deskripsikan isi gambar secara singkat"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            />
            {errors.alt && <p className="mt-1.5 text-xs text-red-500">{errors.alt}</p>}
          </div>

          {src.trim() && (
            <div className="overflow-hidden rounded-xl border border-[var(--border-app)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-32 w-full object-cover" />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-[var(--border-app)] px-4 py-2 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              Sisipkan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
