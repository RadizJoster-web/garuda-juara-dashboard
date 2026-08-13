export type BannerType = "PARTNERSHIP" | "GOOGLE_ADS";
export type BannerPosition =
  | "HEADER_TOP"
  | "SIDEBAR_RIGHT"
  | "IN_ARTICLE"
  | "FOOTER_BOTTOM";

export interface Banner {
  id: string;
  title: string;
  type: BannerType;
  position: BannerPosition;
  imageUrl: string | null;
  targetUrl: string | null;
  scriptCode: string | null;
  isActive: boolean;
  impressions: number;
  clicks: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

export interface BannerPayload {
  title: string;
  placementId?: string;
  type: BannerType;
  targetUrl?: string;
  imageUrl?: string;
  googleAdsCode?: string;
  pageLocation?: string;
  size?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
}

export const bannersService = {
  async getBanners(): Promise<{ success: boolean; data: Banner[] }> {
    const res = await fetch("/api/v1/banners");
    if (!res.ok) throw new Error("Gagal mengambil data banner");
    return res.json();
  },

  async createBanner(payload: BannerPayload) {
    const res = await fetch("/api/v1/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateBanner(id: string, payload: Partial<BannerPayload>) {
    const res = await fetch(`/api/v1/banners/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async toggleStatus(id: string, isActive: boolean) {
    const res = await fetch(`/api/v1/banners/${id}/toggle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    return res.json();
  },

  async deleteBanner(id: string) {
    const res = await fetch(`/api/v1/banners/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
