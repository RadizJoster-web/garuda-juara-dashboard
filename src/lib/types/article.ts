export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";
export type ArticleEditorMode = "create" | "edit";
export type SaveState = "idle" | "saving" | "saved" | "unsaved" | "error";
export type SportType =
  | "football"
  | "basketball"
  | "badminton"
  | "volleyball"
  | "motorsport"
  | "other";

export interface Category {
  id: string;
  name: string;
  slug?: string;
}

export interface ArticleMedia {
  url: string;
  alt: string;
  fileName?: string;
  fileSizeBytes?: number;
}

export interface SeoMetadata {
  seoTitle: string;
  metaDescription: string;
  slug: string;
  slugTouchedManually?: boolean;
}

export interface Scorer {
  id: string;
  player: string;
  minute?: number | null;
}

export interface ScoreData {
  sport: SportType;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  matchLabel?: string;
  homeScorers: Scorer[];
  awayScorers: Scorer[];
}

export interface ArticleValidationErrors {
  title?: string;
  content?: string;
  categoryId?: string;
  thumbnail?: string;
  slug?: string;
}

export interface Article {
  id?: string;
  title: string;
  description: string;
  content: string;
  status: ArticleStatus;
  categoryId: string | null;
  thumbnail: ArticleMedia | null;
  seo: SeoMetadata;
  updatedAt?: string | null;
  createdAt?: string | null;
}
