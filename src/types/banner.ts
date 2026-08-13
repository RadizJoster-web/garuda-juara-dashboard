export type BannerType = 'PARTNERSHIP' | 'GOOGLE_ADS';

export interface BannerStats {
  totalImpressions: number;
  totalClicks: number;
  ctr: number;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string | null;
  targetUrl: string | null;
  placementId: string;
  type: BannerType;
  googleAdsCode: string | null;
  pageLocation: string | null;
  size: string | null;
  isActive: boolean;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  stats: BannerStats;
}

export interface CreateBannerPayload {
  title: string;
  placementId: string;
  type: BannerType;
  imageUrl?: string;
  targetUrl?: string;
  googleAdsCode?: string;
  pageLocation?: string;
  size?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface UpdateBannerPayload extends Partial<CreateBannerPayload> {}
