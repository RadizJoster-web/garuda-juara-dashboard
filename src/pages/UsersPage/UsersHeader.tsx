"use client";

import React from "react";
import { UserPlus } from "lucide-react";

interface UsersHeaderProps {
  onAddClick: () => void;
}

export default function UsersHeader({ onAddClick }: UsersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Manajemen Pengguna
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Kelola hak akses akun penulis, editor, dan pengelola portal Garuda
          Juara.
        </p>
      </div>

      <button
        onClick={onAddClick}
        className="py-2.5 px-4 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs shadow-[var(--primary)]/20 transition-all cursor-pointer"
      >
        <UserPlus className="w-4 h-4" />
        <span>Tambah Pengguna</span>
      </button>
    </div>
  );
}
