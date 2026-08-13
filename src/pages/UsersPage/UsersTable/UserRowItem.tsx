"use client";

import React from "react";
import { UserItem } from "@/services/users.service";
import {
  Edit2,
  Trash2,
  ShieldCheck,
  Shield,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface UserRowItemProps {
  user: UserItem;
  onEdit: (user: UserItem) => void;
  onDelete: (id: string) => void;
}

export default function UserRowItem({
  user,
  onEdit,
  onDelete,
}: UserRowItemProps) {
  return (
    <tr className="hover:bg-[var(--bg-elevated)]/50 transition-colors">
      <td className="px-6 py-4 font-semibold text-[var(--text-main)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 flex items-center justify-center font-bold text-xs shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span>{user.name}</span>
            <span className="text-[10px] text-[var(--text-muted)] font-normal">
              {user.email}
            </span>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        {user.role === "SUPER_ADMIN" ? (
          <span className="px-2.5 py-1 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 text-[10px] font-bold flex items-center gap-1 w-fit">
            <ShieldCheck className="w-3.5 h-3.5" />
            SUPER ADMIN
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[10px] font-bold flex items-center gap-1 w-fit">
            <Shield className="w-3.5 h-3.5" />
            PENULIS / ADMIN
          </span>
        )}
      </td>
      <td className="px-6 py-4">
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit ${
            user.isActive
              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
              : "bg-red-500/10 text-red-500 border border-red-500/20"
          }`}
        >
          {user.isActive ? (
            <CheckCircle2 className="w-3 h-3" />
          ) : (
            <XCircle className="w-3 h-3" />
          )}
          {user.isActive ? "AKTIF" : "NONAKTIF"}
        </span>
      </td>
      <td className="px-6 py-4 text-[var(--text-muted)]">
        {user.articlesCount ?? 0} Artikel
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onEdit(user)}
            className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer"
            title="Edit Pengguna"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(user.id)}
            className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
            title="Hapus Pengguna"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
