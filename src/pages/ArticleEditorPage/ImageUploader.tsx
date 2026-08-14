"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Loader2, X, Upload } from "lucide-react";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
}

export default function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/v1/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Gagal mengunggah gambar");

      const data = await res.json();
      const imageUrl = data.data?.url || data.url;
      if (imageUrl) {
        onChange(imageUrl);
      }
    } catch (error) {
      console.error("Upload file error:", error);
      alert("Gagal mengunggah thumbnail.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
        Header / Thumbnail Berita
      </label>

      {value ? (
        <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-[var(--border-app)] bg-[var(--bg-elevated)] group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Thumbnail Artikel"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-red-700 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Hapus Thumbnail
            </button>
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-44 rounded-2xl border-2 border-dashed border-[var(--border-app)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] transition-all cursor-pointer group">
          {isUploading ? (
            <div className="flex flex-col items-center text-[var(--primary)]">
              <Loader2 className="w-7 h-7 animate-spin mb-2" />
              <span className="text-xs font-semibold">
                Mengunggah ke Cloudflare...
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center p-4">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border-app)] flex items-center justify-center mb-2 text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[var(--text-main)]">
                Klik atau Drag untuk upload thumbnail
              </span>
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5">
                PNG, JPG, WEBP (Max 5MB)
              </span>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={isUploading}
            onChange={handleFileUpload}
          />
        </label>
      )}
    </div>
  );
}
