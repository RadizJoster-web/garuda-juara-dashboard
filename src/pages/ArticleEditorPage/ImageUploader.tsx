"use client";

import { useRef, useState } from "react";
import { ImageOff, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import type { ArticleMedia } from "@/lib/types/article";
import { ConfirmModal } from "@/components/editor/ConfirmModal";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

interface ImageUploaderProps {
  value: ArticleMedia | null;
  onChange: (media: ArticleMedia | null) => void;
  error?: string;
}

type UploadState = "idle" | "uploading" | "error";

/**
 * MOCK UPLOAD: reads the file locally into an object URL to simulate an
 * upload round-trip. Replace `mockUploadFile` with a real call to your
 * media/upload API — the surrounding UI states (idle/uploading/error)
 * already match what a real request needs.
 */
function mockUploadFile(file: File): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    setTimeout(() => resolve(url), 900);
  });
}

export function ImageUploader({ value, onChange, error }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  function validateFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return "Format tidak didukung. Gunakan JPG, PNG, atau WEBP.";
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return "Ukuran file terlalu besar. Maksimal 5MB.";
    }
    return null;
  }

  async function handleFile(file: File) {
    const validationError = validateFile(file);
    if (validationError) {
      setLocalError(validationError);
      setUploadState("error");
      return;
    }
    setLocalError(null);
    setUploadState("uploading");
    try {
      const url = await mockUploadFile(file);
      onChange({ url, alt: "", fileName: file.name, fileSizeBytes: file.size });
      setUploadState("idle");
    } catch {
      setLocalError("Gagal mengunggah gambar. Coba lagi.");
      setUploadState("error");
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  const displayError = localError ?? error;

  return (
    <div>
      {!value ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragActive
              ? "border-[var(--primary)] bg-[var(--primary)]/5"
              : displayError
                ? "border-red-500/50 bg-red-500/5"
                : "border-[var(--border-app)] bg-[var(--bg-elevated)]"
          }`}
        >
          {uploadState === "uploading" ? (
            <>
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-[var(--primary)]" aria-hidden="true" />
              <p className="text-sm text-[var(--text-muted)]">Mengunggah gambar...</p>
            </>
          ) : (
            <>
              {displayError ? (
                <ImageOff className="mb-2 h-6 w-6 text-red-500" aria-hidden="true" />
              ) : (
                <UploadCloud className="mb-2 h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />
              )}
              <p className="text-sm font-medium text-[var(--text-main)]">
                Seret &amp; lepas gambar di sini, atau
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-1 text-sm font-medium text-[var(--primary)] underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-[var(--primary)] rounded"
              >
                pilih file
              </button>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                JPG, PNG, atau WEBP · Maks 5MB · Rasio disarankan 16:9
              </p>
              {displayError && <p className="mt-2 text-xs text-red-500">{displayError}</p>}
            </>
          )}
          <label htmlFor="thumbnail-input" className="sr-only">
            Unggah gambar thumbnail
          </label>
          <input
            id="thumbnail-input"
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="group relative overflow-hidden rounded-xl border border-[var(--border-app)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt={value.alt || "Pratinjau thumbnail"} className="aspect-video w-full object-cover" />
          <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-black/60 via-black/0 to-black/0 p-3 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-label="Ganti gambar"
              title="Ganti gambar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              aria-label="Hapus gambar"
              title="Hapus gambar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-red-600 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </div>
      )}

      {value && (
        <div className="mt-3">
          <label htmlFor="thumbnail-alt" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
            Teks Alternatif (ALT)
          </label>
          <input
            id="thumbnail-alt"
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="Deskripsikan isi gambar untuk aksesibilitas & SEO"
            className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
          />
        </div>
      )}

      {confirmRemove && (
        <ConfirmModal
          title="Hapus thumbnail?"
          description="Gambar ini akan dihapus dari artikel. Anda dapat mengunggah gambar baru kapan saja."
          confirmLabel="Hapus"
          tone="danger"
          onCancel={() => setConfirmRemove(false)}
          onConfirm={() => {
            onChange(null);
            setConfirmRemove(false);
          }}
        />
      )}
    </div>
  );
}
