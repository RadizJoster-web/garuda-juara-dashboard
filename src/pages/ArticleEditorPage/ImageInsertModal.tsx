"use client";

import React, { useState } from "react";
import { X, Upload, Loader2, Image as ImageIcon } from "lucide-react";

interface ImageInsertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (url: string, alt: string) => void;
}

export default function ImageInsertModal({
  isOpen,
  onClose,
  onInsert,
}: ImageInsertModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [altText, setAltText] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleFileChange = (selectedFile: File) => {
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleUploadAndInsert = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      // Call API upload backend (Cloudflare R2 / S3 / Direct)
      const res = await fetch("/api/v1/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Gagal mengunggah gambar");

      const data = await res.json();
      const uploadedUrl = data.data?.url || data.url || previewUrl;

      onInsert(uploadedUrl, altText.trim() || "Gambar Berita");
      handleReset();
      onClose();
    } catch (error) {
      console.error("Error upload:", error);
      alert("Gagal mengunggah gambar. Silakan coba lagi.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl("");
    setAltText("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-app)]">
          <div className="flex items-center gap-2 text-[var(--text-main)] font-bold text-sm">
            <ImageIcon className="w-4 h-4 text-[var(--primary)]" />
            <span>Tambah Gambar Berita</span>
          </div>
          <button
            type="button"
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {previewUrl ? (
            <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-[var(--border-app)] bg-[var(--bg-elevated)] group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={handleReset}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex flex-col items-center justify-center w-full h-44 rounded-2xl border-2 border-dashed border-[var(--border-app)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] transition-all cursor-pointer"
            >
              <Upload className="w-8 h-8 text-[var(--text-muted)] mb-2" />
              <span className="text-xs font-semibold text-[var(--text-main)]">
                Drag & Drop atau Pilih Gambar
              </span>
              <span className="text-[10px] text-[var(--text-muted)] mt-1">
                PNG, JPG, WEBP (Maks 5MB)
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && handleFileChange(e.target.files[0])
                }
              />
            </label>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-1">
              Deskripsi Gambar (Alt Text)
            </label>
            <input
              type="text"
              placeholder="Contoh: Suasana pertandingan babak pertama"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                handleReset();
                onClose();
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!file || isUploading}
              onClick={handleUploadAndInsert}
              className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isUploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isUploading ? "Mengunggah..." : "Tambah Gambar"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
