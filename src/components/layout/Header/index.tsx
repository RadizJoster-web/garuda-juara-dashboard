"use client";

import React from "react";
import Breadcrumb from "./Breadcrumb";
import UserMenu from "./UserMenu";
import { Menu } from "lucide-react";

interface HeaderProps {
  onOpenMobileSidebar?: () => void;
}

export default function Header({ onOpenMobileSidebar }: HeaderProps) {
  return (
    <header className="h-16 border-b border-[var(--border-app)] bg-[var(--bg-surface)]/80 backdrop-blur-md sticky top-0 z-20 px-4 md:px-8 flex items-center justify-between transition-colors duration-200">
      <div className="flex items-center gap-3">
        {/* Tombol Hamburger Menu (Hanya Muncul di Mobile) */}
        <button
          onClick={onOpenMobileSidebar}
          type="button"
          className="p-2 rounded-xl border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-main)] md:hidden cursor-pointer"
          aria-label="Buka Menu Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Breadcrumb />
      </div>

      <UserMenu />
    </header>
  );
}
