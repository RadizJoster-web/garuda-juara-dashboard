export type ArticleStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface ArticleAuthor {
  id: string;
  name: string;
  email: string;
}

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
}

// Article item in list view (from GET /articles)
export interface ArticleListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  status: ArticleStatus;
  viewsCount: number;
  publishedAt: string | null;
  createdAt: string;
  category: ArticleCategory | null;
  author: ArticleAuthor | null;
}

// Full article detail (from GET /articles/:id)
export interface Article extends ArticleListItem {
  content: string;
  captionImage: string | null;
  categoryId: string | null;
  authorId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  updatedAt: string;
  deletedAt: string | null;
}

// Payload for creating a new article
export interface CreateArticlePayload {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  imageUrl?: string;
  captionImage?: string;
  categoryId?: string;
  status?: ArticleStatus;
  publishedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
}

// Payload for updating an existing article
export interface UpdateArticlePayload extends Partial<CreateArticlePayload> {}

// Query params for article list
export interface ArticleListParams {
  status?: ArticleStatus;
  categoryId?: string;
  search?: string;
}
