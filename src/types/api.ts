// Generic API Response Types for Garuda Juara Dashboard

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  error?: ApiError;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  details?: unknown;
}

// Query parameter types for paginated endpoints
export interface PaginationParams {
  page?: number;
  limit?: number;
}
