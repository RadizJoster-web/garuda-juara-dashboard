"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, User as UserIcon } from "lucide-react";
import { showToast } from "@/components/ui/Toast";

export default function UserProfileCard() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      showToast.info("Sampai Jumpa!", "Anda telah keluar dari sistem.");
    } catch {
      showToast.error("Gagal Logout", "Terjadi kesalahan saat mengakhiri sesi.");
    }
  };

  return (
    <div className="p-4 border-t border-[var(--border-app)] bg-[var(--bg-app)]">
      <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 flex items-center justify-center font-bold text-sm shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-[var(--text-main)] truncate">
              {user?.name || "Pengelola"}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate">
              {user?.email || "admin@garudajuara.com"}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Keluar Akun"
          className="p-2 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}