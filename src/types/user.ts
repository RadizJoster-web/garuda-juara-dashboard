import type { Role } from './auth';

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  suspendedAt: string | null;
  suspendedUntil: string | null;
  suspendReason: string | null;
  createdAt: string;
  _count: {
    articles: number;
  };
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface SuspendUserPayload {
  durationMinutes?: number;
  customDate?: string;
  reason: string;
}
