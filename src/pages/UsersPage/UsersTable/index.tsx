"use client";

import React from "react";
import { UserItem } from "@/services/users.service";
import UserRowItem from "./UserRowItem";
import { Users as UsersIcon } from "lucide-react";

interface UsersTableProps {
  users: UserItem[];
  isLoading: boolean;
  onEdit: (user: UserItem) => void;
  onDelete: (id: string) => void;
}

export default function UsersTable({
  users,
  isLoading,
  onEdit,
  onDelete,
}: UsersTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span className="text-xs text-[var(--text-muted)]">
          Memuat data pengguna...
        </span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
        <UsersIcon className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
        <h3 className="text-sm font-bold text-[var(--text-main)]">
          Tidak ada pengguna ditemukan
        </h3>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-[var(--text-main)]">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-app)] uppercase text-[10px] font-semibold text-[var(--text-muted)] tracking-wider">
            <tr>
              <th className="px-6 py-4">Nama & Email</th>
              <th className="px-6 py-4">Role Akses</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Kontribusi</th>
              <th className="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-app)]">
            {users.map((item) => (
              <UserRowItem
                key={item.id}
                user={item}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
