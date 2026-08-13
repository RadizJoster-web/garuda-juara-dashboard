export interface HeadlineArticle {
  id: string;
  title: string;
  slug: string;
  imageUrl: string | null;
  publishedAt: string | null;
  viewsCount: number;
  author: {
    name: string;
  };
}

export interface HeadlineCategory {
  id: string;
  name: string;
  slug: string;
  maxHeadlines: number;
}

export interface Headline {
  id: string;
  position: number;
  category: HeadlineCategory;
  article: HeadlineArticle;
}

export interface CreateHeadlinePayload {
  categoryId: string;
  articleId: string;
}

export interface ReorderHeadlinesPayload {
  items: Array<{
    id: string;
    position: number;
  }>;
}
