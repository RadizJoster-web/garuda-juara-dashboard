export type LogAction = "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT";

export interface AuditLogItem {
  id: string;
  userName: string;
  userEmail: string;
  action: LogAction;
  module: string;
  description: string;
  createdAt: string;
}

export interface LogsQueryFilter {
  page?: number;
  limit?: number;
  search?: string;
  action?: LogAction | "ALL";
  module?: string;
}

export interface LogsResponse {
  success: boolean;
  message?: string;
  data: AuditLogItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const logsService = {
  async getActivityLogs(filters: LogsQueryFilter = {}): Promise<LogsResponse> {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append("page", filters.page.toString());
      if (filters.limit) params.append("limit", filters.limit.toString());
      if (filters.search) params.append("search", filters.search);
      if (filters.action && filters.action !== "ALL")
        params.append("action", filters.action);
      if (filters.module && filters.module !== "ALL")
        params.append("module", filters.module);

      const res = await fetch(`/api/v1/logs/activities?${params.toString()}`);

      if (!res.ok) {
        console.warn(
          `[LogsService Warning] Fetch logs returned status ${res.status}`,
        );
        return {
          success: false,
          data: [],
          pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
        };
      }

      const json = await res.json();
      const rawLogs = json.data?.logs ?? [];
      const pagination = json.data?.pagination ?? {
        total: 0,
        page: filters.page || 1,
        limit: filters.limit || 20,
        totalPages: 1,
      };

      const formattedData: AuditLogItem[] = rawLogs.map((item: any) => ({
        id: String(item.id),
        userName: item.user?.name ?? item.userName ?? "Sistem",
        userEmail: item.user?.email ?? item.userEmail ?? "-",
        action: item.action as LogAction,
        module: item.module ?? "SYSTEM",
        description: item.description ?? "",
        createdAt: item.createdAt ?? new Date().toISOString(),
      }));

      return {
        success: json.success ?? true,
        message: json.message,
        data: formattedData,
        pagination,
      };
    } catch (error) {
      console.error("[LogsService Error] Catch block hit:", error);
      return {
        success: false,
        data: [],
        pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
      };
    }
  },
};
