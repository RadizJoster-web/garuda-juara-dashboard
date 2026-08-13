import { AuditLogItem } from "@/services/logs.service";

interface LogsTableProps {
  logs: AuditLogItem[];
  loading: boolean;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (newPage: number) => void;
}

export default function LogsTable({
  logs,
  loading,
  pagination,
  onPageChange,
}: LogsTableProps) {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
          <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
            <tr>
              <th className="px-6 py-3">Pengguna</th>
              <th className="px-6 py-3">Aksi</th>
              <th className="px-6 py-3">Deskripsi</th>
              <th className="px-6 py-3">Waktu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  Memuat data log aktivitas...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  Tidak ada log aktivitas ditemukan.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30"
                >
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    <div>{log.userName}</div>
                    <div className="text-xs text-gray-400">{log.userEmail}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        log.action === "CREATE"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : log.action === "UPDATE"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                          : log.action === "DELETE"
                          ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 max-w-md truncate">
                    {log.description}
                  </td>
                  <td className="px-6 py-4 text-xs whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-3 border-t border-gray-200 dark:border-gray-700">
          <button
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="px-3 py-1 border rounded text-xs disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <span className="text-xs text-gray-500">
            Halaman {pagination.page} dari {pagination.totalPages}
          </span>
          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="px-3 py-1 border rounded text-xs disabled:opacity-50"
          >
            Selanjutnya
          </button>
        </div>
      )}
    </div>
  );
}