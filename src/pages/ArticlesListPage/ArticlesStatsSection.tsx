"use client";

import React from "react";
import { FileCheck, FileEdit, Clock, Eye } from "lucide-react";

interface ArticlesStats {
  totalPublished: number;
  totalDrafts: number;
  totalScheduled: number;
  totalViews: number;
}

interface ArticlesStatsSectionProps {
  stats?: ArticlesStats;
  isLoading: boolean;
}

export default function ArticlesStatsSection({
  stats,
  isLoading,
}: ArticlesStatsSectionProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] animate-pulse"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Terpublikasi",
      value: (stats?.totalPublished ?? 0).toLocaleString("id-ID"),
      icon: <FileCheck className="w-4 h-4 text-emerald-500" />,
    },
    {
      label: "Draf Ditulis",
      value: (stats?.totalDrafts ?? 0).toLocaleString("id-ID"),
      icon: <FileEdit className="w-4 h-4 text-amber-500" />,
    },
    {
      label: "Terjadwal",
      value: (stats?.totalScheduled ?? 0).toLocaleString("id-ID"),
      icon: <Clock className="w-4 h-4 text-blue-500" />,
    },
    {
      label: "Total Pembaca",
      value: (stats?.totalViews ?? 0).toLocaleString("id-ID"),
      icon: <Eye className="w-4 h-4 text-[var(--primary)]" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((item, idx) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
              {item.label}
            </span>
            <span className="text-xl font-bold font-display text-[var(--text-main)]">
              {item.value}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)]">
            {item.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
