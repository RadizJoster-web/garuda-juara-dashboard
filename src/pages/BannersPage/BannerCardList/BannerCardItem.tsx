"use client";

import React from "react";
import { Banner } from "@/services/banners.service";
import {
  Code,
  Edit2,
  Trash2,
  Eye,
  MousePointerClick,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface BannerCardItemProps {
  banner: Banner;
  positionLabel: string;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, currentActive: boolean) => void;
}

export default function BannerCardItem({
  banner,
  positionLabel,
  onEdit,
  onDelete,
  onToggleStatus,
}: BannerCardItemProps) {
  return (
    <div
      className={`rounded-2xl bg-[var(--bg-surface)] border overflow-hidden flex flex-col justify-between transition-all shadow-xs ${
        banner.isActive
          ? "border-[var(--border-app)]"
          : "border-red-500/30 opacity-75"
      }`}
    >
      <div>
        {/* Banner Preview Box */}
        <div className="relative h-40 bg-[var(--bg-elevated)] flex items-center justify-center p-3 border-b border-[var(--border-app)]">
          {banner.type === "IMAGE" && banner.imageUrl ? (
            <img
              src={banner.imageUrl}
              alt={banner.title}
              className="w-full h-full object-contain rounded-lg"
            />
          ) : (
            <div className="text-center font-mono text-[11px] text-[var(--text-muted)] p-2 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-app)] w-full h-full flex flex-col items-center justify-center gap-1">
              <Code className="w-5 h-5 text-[var(--primary)]" />
              <span>Google Ads Script Block</span>
            </div>
          )}

          <span className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/70 text-white font-mono text-[9px] uppercase tracking-wider backdrop-blur-xs">
            {positionLabel}
          </span>
        </div>

        {/* Banner Detail & Toggle */}
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-bold font-display text-[var(--text-main)] truncate">
              {banner.title}
            </h3>
            <button
              onClick={() => onToggleStatus(banner.id, banner.isActive)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                banner.isActive
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  : "bg-red-500/10 text-red-500 border border-red-500/20"
              }`}
            >
              {banner.isActive ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>TAYANG</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3 h-3" />
                  <span>NONAKTIF</span>
                </>
              )}
            </button>
          </div>

          {/* Analytics Badge */}
          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-[var(--border-app)]">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--bg-elevated)]">
              <Eye className="w-3.5 h-3.5 text-blue-500" />
              <div>
                <span className="text-[10px] text-[var(--text-muted)] block">
                  Tampil
                </span>
                <span className="text-xs font-bold text-[var(--text-main)]">
                  {(banner.impressions ?? 0).toLocaleString("id-ID")}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--bg-elevated)]">
              <MousePointerClick className="w-3.5 h-3.5 text-emerald-500" />
              <div>
                <span className="text-[10px] text-[var(--text-muted)] block">
                  Diklik
                </span>
                <span className="text-xs font-bold text-[var(--text-main)]">
                  {(banner.clicks ?? 0).toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-3 border-t border-[var(--border-app)] bg-[var(--bg-elevated)] flex items-center justify-end gap-2">
        <button
          onClick={() => onEdit(banner)}
          className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer"
          title="Edit Banner"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onDelete(banner.id)}
          className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
          title="Hapus Banner"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
