"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Moon, Sun, ShieldCheck, Shield } from "lucide-react";

export default function UserMenu() {
  const { user, theme, toggleTheme } = useAuth();

  return (
    <div className="flex items-center gap-4">
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        type="button"
        className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
        title={theme === "dark" ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-indigo-500" />
        )}
      </button>

      {/* Role Badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)]">
        {user?.role === "SUPER_ADMIN" ? (
          <>
            <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
            <span className="text-xs font-bold text-[var(--primary)] tracking-wide">
              SUPER ADMIN
            </span>
          </>
        ) : (
          <>
            <Shield className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-bold text-blue-500 tracking-wide">
              PENULIS / ADMIN
            </span>
          </>
        )}
      </div>
    </div>
  );
}
