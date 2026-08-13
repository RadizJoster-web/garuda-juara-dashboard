import { AuthUser, LoginRequest, LoginResponse } from "@/types/auth";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: {
    code: string;
    details?: {
      suspendedUntil?: string;
      reason?: string;
    };
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok && !data.error) {
      throw new Error(data.message || "Gagal melakukan login");
    }
    return data;
  },

  async getMe(): Promise<ApiResponse<AuthUser>> {
    const response = await fetch("/api/v1/auth/me", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Gagal mengambil data user");
    }
    return data;  
  },

  async logout(): Promise<void> {
    await fetch("/api/v1/auth/logout", {
      method: "POST",
    });
  },
};