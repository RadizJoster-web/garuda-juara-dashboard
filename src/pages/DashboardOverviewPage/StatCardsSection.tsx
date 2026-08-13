"use client";

import React from "react";
import { DashboardStats } from "@/services/dashboard.service";
import {
  FileText,
  Eye,
  Pin,
  Image as BannerIcon,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

interface StatCardsSectionProps {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function StatCardsSection({
  stats,
  isLoading,
}: StatCardsSectionProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] animate-pulse p-5"
          />
        ))}
      </div>
    );
  }

  const growth = stats?.viewsGrowthPercentage ?? 0;
  const isGrowthPositive = growth >= 0;

  // Evaluasi nilai aman dengan fallback 0 sebelum memanggil toLocaleString()
  const totalArticles = (stats?.totalArticles ?? 0).toLocaleString("id-ID");
  const totalViews = (stats?.totalViews ?? 0).toLocaleString("id-ID");
  const activeHeadlines = (stats?.activeHeadlines ?? 0).toLocaleString("id-ID");
  const activeBanners = (stats?.activeBanners ?? 0).toLocaleString("id-ID");

  const cards = [
    {
      title: "Total Artikel",
      value: totalArticles,
      description: "Terpublikasi & Draf",
      icon: <FileText className="w-5 h-5 text-blue-500" />,
      badgeBg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Total Pembaca",
      value: totalViews,
      description: (
        <span className="flex items-center gap-1 font-semibold">
          {isGrowthPositive ? (
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />+{growth}%
            </span>
          ) : (
            <span className="text-red-500 flex items-center gap-0.5">
              <TrendingDown className="w-3.5 h-3.5" />
              {growth}%
            </span>
          )}
          <span className="text-[var(--text-muted)] font-normal">
            vs bulan lalu
          </span>
        </span>
      ),
      icon: <Eye className="w-5 h-5 text-emerald-500" />,
      badgeBg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Headline Aktif",
      value: activeHeadlines,
      description: "Tersemat di Kategori",
      icon: <Pin className="w-5 h-5 text-[var(--primary)]" />,
      badgeBg: "bg-[var(--primary)]/10 border-[var(--primary)]/20",
    },
    {
      title: "Banner Iklan Aktif",
      value: activeBanners,
      description: "Partnership & Google Ads",
      icon: <BannerIcon className="w-5 h-5 text-purple-500" />,
      badgeBg: "bg-purple-500/10 border-purple-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="p-5 md:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-xs transition-all hover:border-[var(--primary)]/30 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              {card.title}
            </span>
            <div className={`p-2.5 rounded-xl border ${card.badgeBg}`}>
              {card.icon}
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
              {card.value}
            </h3>
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-2">
            {card.description}
          </div>
        </div>
      ))}
    </div>
  );
}
