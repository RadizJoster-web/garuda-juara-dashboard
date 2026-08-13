export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  description: string | null;
  ipAddress: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface LoginHistoryEntry {
  id: string;
  userId: string;
  ipAddress: string;
  userAgent: string | null;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
}

export interface LogsQueryParams {
  page?: number;
  limit?: number;
  action?: string;
  userId?: string;
  search?: string;
}

export interface LoginHistoryQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  userId?: string;
}
