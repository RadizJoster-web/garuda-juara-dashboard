"use client";

import React from "react";
import { Search } from "lucide-react";
import { Role } from "@/types/auth";

interface UsersFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  roleFilter: Role | "ALL";
  onRoleFilterChange: (role: Role | "ALL") => void;
}

export default function UsersFilter({
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
}: UsersFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      <div className="relative flex-1 max-w-xs">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama atau email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      <select
        value={roleFilter}
        onChange={(e) => onRoleFilterChange(e.target.value as Role | "ALL")}
        className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
      >
        <option value="ALL">Semua Peran (Role)</option>
        <option value="SUPER_ADMIN">Super Admin</option>
        <option value="ADMIN">Penulis / Admin</option>
      </select>
    </div>
  );
}
