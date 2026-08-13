export interface Category {
  id: string;
  name: string;
  slug: string;
  maxHeadlines: number;
  createdAt: string;
  _count: {
    articles: number;
  };
}

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  maxHeadlines?: number;
}

export interface UpdateCategoryPayload {
  name?: string;
  slug?: string;
  maxHeadlines?: number;
}
