"use client";

import React from "react";
import { Banner } from "@/services/banners.service";
import BannerCardItem from "./BannerCardItem";
import { Image as ImageIcon } from "lucide-react";

interface BannerCardListProps {
  banners: Banner[];
  isLoading: boolean;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, currentActive: boolean) => void;
}

const positionLabels: Record<string, string> = {
  HEADER_TOP: "Header Atas (728x90)",
  SIDEBAR_RIGHT: "Sidebar Kanan (300x250)",
  IN_ARTICLE: "Di Dalam Artikel",
  FOOTER_BOTTOM: "Footer Sticky Bawah",
};

export default function BannerCardList({
  banners,
  isLoading,
  onEdit,
  onDelete,
  onToggleStatus,
}: BannerCardListProps) {
  if (isLoading) {
    return (
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span className="text-xs text-[var(--text-muted)]">
          Memuat daftar slot iklan...
        </span>
      </div>
    );
  }

  if (banners.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <ImageIcon className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
        <h3 className="text-sm font-bold text-[var(--text-main)]">
          Belum Ada Slot Iklan Ditambahkan
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Mulai pasang banner mitra atau script Google AdSense sekarang.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {banners.map((item) => (
        <BannerCardItem
          key={item.id}
          banner={item}
          positionLabel={positionLabels[item.position] || item.position}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </div>
  );
}
    