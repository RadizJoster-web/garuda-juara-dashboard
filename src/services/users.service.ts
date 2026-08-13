import { Role } from "@/types/auth";

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  suspendedUntil?: string | null;
  suspendReason?: string | null;
  createdAt: string;
  articlesCount?: number;
}

export interface UserPayload {
  name: string;
  email: string;
  password?: string;
  role: Role;
  isActive?: boolean; 
  suspendedUntil?: string; 
  suspendReason?: string;  
}

async function parseJsonResponse(res: Response) {
  const text = await res.text();
  if (!text) return { success: res.ok };
  try {
    return JSON.parse(text);
  } catch (err) {
    return { success: res.ok, message: text };
  }
}

export const usersService = {
  // Mengambil daftar Admin
  async getUsers(): Promise<{ success: boolean; data: UserItem[] }> {
    const res = await fetch("/api/v1/admins");
    if (!res.ok) throw new Error("Gagal mengambil data admin");
    const json = await parseJsonResponse(res);

    const formattedData = (json.data || []).map((u: any) => ({
      id: String(u.id),
      name: u.name ?? "",
      email: u.email ?? "",
      role: u.role ?? "ADMIN",
      isActive: Boolean(u.isActive),
      suspendedUntil: u.suspendedUntil ?? null,
      suspendReason: u.suspendReason ?? null,
      createdAt: u.createdAt ?? new Date().toISOString(),
      articlesCount: Number(u.articlesCount ?? 0),
    }));

    return { success: true, data: formattedData };
  },

  // Tambah Admin
  async createUser(payload: UserPayload) {
    const res = await fetch("/api/v1/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return parseJsonResponse(res);
  },

  // Update / Toggle Status Suspend Admin
  async updateUser(id: string, payload: Partial<UserPayload>) {
    if (payload.isActive !== undefined) {
      const endpoint = payload.isActive
        ? `/api/v1/admins/${id}/unsuspend`
        : `/api/v1/admins/${id}/suspend`;

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: payload.isActive
          ? JSON.stringify({})
          : JSON.stringify({
              durationMinutes: 525600,
              reason: "Ditangguhkan oleh Super Admin",
            }),
      });
      return parseJsonResponse(res);
    }

    const res = await fetch(`/api/v1/admins/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return parseJsonResponse(res);
  },

  // Hapus Admin
  async deleteUser(id: string) {
    const res = await fetch(`/api/v1/admins/${id}`, {
      method: "DELETE",
    });
    return parseJsonResponse(res);
  },
};
