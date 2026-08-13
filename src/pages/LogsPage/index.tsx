"use client";

import { useEffect, useState, useCallback } from "react";
import {
  logsService,
  AuditLogItem,
  LogsQueryFilter,
} from "@/services/logs.service";
import LogsHeader from "./LogsHeader";
import LogsFilter from "./LogsFilter";
import LogsTable from "./LogsTable";

export default function LogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filters, setFilters] = useState<LogsQueryFilter>({
    page: 1,
    limit: 6, // Menggunakan limit 6 aktivitas per halaman
    search: "",
    action: "ALL",
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 6,
    totalPages: 1,
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await logsService.getActivityLogs(filters);
      setLogs(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Gagal memuat log aktivitas:", error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleFilterChange = (newFilters: Partial<LogsQueryFilter>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <div className="p-6 space-y-6">
      <LogsHeader />

      {/* Wrapper menggunakan variabel CSS tema lokal agar konsisten dalam mode gelap/terang */}
      <div className="border border-[var(--border-app)] rounded-2xl shadow-sm overflow-hidden space-y-4 p-5">
        <LogsFilter filters={filters} onFilterChange={handleFilterChange} />

        <LogsTable
          logs={logs}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
