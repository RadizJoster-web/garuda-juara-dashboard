"use client";

import React from "react";
import { Plus } from "lucide-react";

interface BannerHeaderProps {
  onAddClick: () => void;
}

export default function BannerHeader({ onAddClick }: BannerHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Iklan & Banner Manager
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Kelola slot iklan Google AdSense, banner partner sponsorship, dan
          penempatan iklan portal.
        </p>
      </div>

      <button
        onClick={onAddClick}
        className="py-2.5 px-4 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs shadow-[var(--primary)]/20 transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Tambah Slot Iklan</span>
      </button>
    </div>
  );
}
