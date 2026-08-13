import { LogsQueryFilter, LogAction } from "@/services/logs.service";

interface LogsFilterProps {
  filters: LogsQueryFilter;
  onFilterChange: (filters: Partial<LogsQueryFilter>) => void;
}

export default function LogsFilter({ filters, onFilterChange }: LogsFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
      <input
        type="text"
        placeholder="Cari deskripsi atau nama admin..."
        value={filters.search || ""}
        onChange={(e) => onFilterChange({ search: e.target.value })}
        className="px-4 py-2 border rounded-lg text-sm w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
      />

      <select
        value={filters.action || "ALL"}
        onChange={(e) => onFilterChange({ action: e.target.value as LogAction | "ALL" })}
        className="px-4 py-2 border rounded-lg text-sm w-full sm:w-48 focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
      >
        <option value="ALL">Semua Aksi</option>
        <option value="CREATE">CREATE</option>
        <option value="UPDATE">UPDATE</option>
        <option value="DELETE">DELETE</option>
        <option value="LOGIN">LOGIN</option>
        <option value="LOGOUT">LOGOUT</option>
      </select>
    </div>
  );
}