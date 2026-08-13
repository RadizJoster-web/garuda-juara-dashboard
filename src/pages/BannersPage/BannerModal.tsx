"use client";

import React, { useState, useEffect } from "react";
import {
  Banner,
  BannerPayload,
  BannerPosition,
  BannerType,
} from "@/services/banners.service";
import { X, Loader2, Code, Image as ImageIcon } from "lucide-react";

interface BannerModalProps {
  isOpen: boolean;
  banner?: Banner | null;
  onClose: () => void;
  onSubmit: (payload: BannerPayload) => Promise<void>;
}

const positions: { label: string; value: BannerPosition }[] = [
  { label: "Header Atas (Leaderboard 728x90)", value: "HEADER_TOP" },
  { label: "Sidebar Kanan (Medium Rectangle 300x250)", value: "SIDEBAR_RIGHT" },
  { label: "Di Dalam Artikel (In-Article Ads)", value: "IN_ARTICLE" },
  { label: "Footer Bawah (Sticky Banner)", value: "FOOTER_BOTTOM" },
];

export default function BannerModal({
  isOpen,
  banner,
  onClose,
  onSubmit,
}: BannerModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<BannerType>("PARTNERSHIP");
  const [position, setPosition] = useState<BannerPosition>("SIDEBAR_RIGHT");
  const [imageUrl, setImageUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [scriptCode, setScriptCode] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (banner) {
      setTitle(banner.title);
      setType(banner.type);
      setPosition(banner.position);
      setImageUrl(banner.imageUrl || "");
      setTargetUrl(banner.targetUrl || "");
      setScriptCode(banner.scriptCode || "");
      setIsActive(banner.isActive);
    } else {
      setTitle("");
      setType("PARTNERSHIP");
      setPosition("SIDEBAR_RIGHT");
      setImageUrl("");
      setTargetUrl("");
      setScriptCode("");
      setIsActive(true);
    }
  }, [banner, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title,
        type,
        position,
        imageUrl,
        targetUrl,
        scriptCode,
        isActive,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-lg p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl my-8">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-app)]">
          <h3 className="text-base font-bold font-display text-[var(--text-main)]">
            {banner ? "Edit Slot Iklan" : "Tambah Slot Iklan Baru"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Judul & Penamaan Iklan */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Judul / Nama Pengiklan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Banner Promo Shopee 12.12 / Google AdSense Sidebar"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          {/* Posisi Penempatan */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Posisi Penempatan Slot
            </label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as BannerPosition)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              {positions.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>
          </div>

          {/* Selector Tipe Iklan */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Tipe Sumber Iklan
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType("PARTNERSHIP")}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  type === "PARTNERSHIP"
                    ? "bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)]"
                    : "bg-[var(--bg-elevated)] border-[var(--border-app)] text-[var(--text-muted)]"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Gambar / Partner</span>
              </button>
              <button
                type="button"
                onClick={() => setType("GOOGLE_ADS")}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  type === "GOOGLE_ADS"
                    ? "bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)]"
                    : "bg-[var(--bg-elevated)] border-[var(--border-app)] text-[var(--text-muted)]"
                }`}
              >
                <Code className="w-4 h-4" />
                <span>Google Ads (Script)</span>
              </button>
            </div>
          </div>

          {/* Field Spesifik berdasarkan Tipe */}
          {type === "PARTNERSHIP" ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
                  URL Gambar Banner
                </label>
                <input
                  type="text"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://domain.com/banner-iklan.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
                  URL Target Klik (Landing Page)
                </label>
                <input
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://partner.com/landing-page"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
                Kode HTML/JS Google Ads Script
              </label>
              <textarea
                rows={5}
                required
                value={scriptCode}
                onChange={(e) => setScriptCode(e.target.value)}
                placeholder='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"></script>...'
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] font-mono text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          )}

          {/* Toggle Active Status */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)]">
            <span className="text-xs font-semibold text-[var(--text-main)]">
              Aktifkan Slot Ini Sekarang
            </span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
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
              <span>Simpan Banner</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
