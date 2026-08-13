export type ArticleStatus = "PUBLISHED" | "DRAFT" | "SCHEDULED" | "ARCHIVED";

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  thumbnailUrl: string | null;
  status: ArticleStatus;
  views: number;
  categoryId: string;
  categoryName: string;
  authorId: string;
  authorName: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalArticles: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ArticlesResponse {
  success: boolean;
  data: Article[];
  meta: PaginationMeta;
}

export interface ArticlesQueryFilter {
  page?: number;
  limit?: number;
  search?: string;
  status?: ArticleStatus | "ALL";
  categoryId?: string;
}

export const articlesService = {
  async getArticles(
    filters: ArticlesQueryFilter = {},
  ): Promise<ArticlesResponse> {
    const params = new URLSearchParams();
    params.append("page", (filters.page || 1).toString());
    params.append("limit", (filters.limit || 6).toString());

    if (filters.search) params.append("search", filters.search);
    if (filters.status && filters.status !== "ALL")
      params.append("status", filters.status);
    if (filters.categoryId) params.append("categoryId", filters.categoryId);

    const res = await fetch(`/api/v1/articles?${params.toString()}`);
    if (!res.ok) throw new Error("Gagal mengambil data artikel");
    return res.json();
  },

  async getArticleById(
    id: string,
  ): Promise<{ success: boolean; data: Article }> {
    const res = await fetch(`/api/v1/articles/${id}`);
    if (!res.ok) throw new Error("Artikel tidak ditemukan");
    return res.json();
  },

  async createArticle(payload: any) {
    const res = await fetch("/api/v1/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateArticle(id: string, payload: any) {
    const res = await fetch(`/api/v1/articles/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteArticle(id: string) {
    const res = await fetch(`/api/v1/articles/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
