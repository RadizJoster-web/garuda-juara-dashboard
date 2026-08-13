// src/services/dashboard.service.ts

export interface DashboardStats {
  totalArticles: number;
  totalViews: number;
  activeHeadlines: number;
  activeBanners: number;
  viewsGrowthPercentage: number;
}

export interface ViewsChartData {
  date: string;
  views: number;
}

export interface TrendingArticle {
  id: string;
  title: string;
  slug: string;
  views: number;
  categoryName: string;
  authorName: string;
  publishedAt: string;
}

export const dashboardService = {
async getStats(): Promise<{ success: boolean; data: DashboardStats }> {
    const res = await fetch("/api/v1/dashboard/stats");
    if (!res.ok) throw new Error("Gagal mengambil data statistik");
    const json = await res.json();
    
    // Memastikan fallback jika data bertumpuk atau null
    return {
      success: json.success ?? true,
      data: json.data?.data || json.data || {
        totalArticles: 0,
        totalViews: 0,
        activeHeadlines: 0,
        activeBanners: 0,
        viewsGrowthPercentage: 0,
      },
    };
  },

  async getViewsChart(): Promise<{ success: boolean; data: ViewsChartData[] }> {
    const res = await fetch("/api/v1/analytics/views-chart");
    if (!res.ok) throw new Error("Gagal mengambil data grafik pembaca");
    return res.json();
  },

  async getTrendingArticles(): Promise<{
    success: boolean;
    data: TrendingArticle[];
  }> {
    const res = await fetch("/api/v1/analytics/trending-articles");
    if (!res.ok) throw new Error("Gagal mengambil daftar artikel populer");
    return res.json();
  },
};
