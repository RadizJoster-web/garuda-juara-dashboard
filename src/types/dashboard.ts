export interface DashboardSummary {
  totalArticles: number;
  totalViews: number;
  viewsToday: number;
  viewsThisWeek: number;
  viewsThisMonth: number;
}

export interface TrendingArticle {
  id: string;
  title: string;
  viewsCount: number;
}

export interface BannerSummary {
  totalActive: number;
  partnership: number;
  googleAds: number;
}

export interface PopularCategory {
  id: string;
  name: string;
  totalArticles: number;
}

export interface DashboardStats {
  summary: DashboardSummary;
  trendingArticles: TrendingArticle[];
  banners?: BannerSummary;
  popularCategories?: PopularCategory[];
}

export interface ViewsDataPoint {
  date: string;
  count: number;
}

export interface TopAuthor {
  id: string;
  name: string;
  email: string;
  totalPublished: number;
  totalViews: number;
}
