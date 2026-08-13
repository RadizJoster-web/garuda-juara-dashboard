"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";
import StatCardsSection from "./StatCardsSection";
import ViewsChartSection from "./ViewsChartSection";
import TrendingArticlesSection from "./TrendingArticlesSection";

export default function DashboardOverviewPage() {
  const { data: statsData, isLoading: isStatsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: dashboardService.getStats,
  });

  const { data: chartData, isLoading: isChartLoading } = useQuery({
    queryKey: ["dashboard-chart"],
    queryFn: dashboardService.getViewsChart,
  });

  const { data: trendingData, isLoading: isTrendingLoading } = useQuery({
    queryKey: ["dashboard-trending"],
    queryFn: dashboardService.getTrendingArticles,
  });

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Ringkasan Dashboard
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Pantau statistik pembaca, performa artikel, dan aktivitas berita
          Garuda Juara secara realtime.
        </p>
      </div>

      {/* Section 1: Stat Cards */}
      <StatCardsSection stats={statsData?.data} isLoading={isStatsLoading} />

      {/* Section 2 & 3: Grafik Pembaca & Top Artikel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ViewsChartSection
            data={chartData?.data}
            isLoading={isChartLoading}
          />
        </div>
        <div>
          <TrendingArticlesSection
            articles={trendingData?.data}
            isLoading={isTrendingLoading}
          />
        </div>
      </div>
    </div>
  );
}
