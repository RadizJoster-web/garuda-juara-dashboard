"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import BrandLogo from "./BrandLogo";
import NavList from "./NavList";
import UserProfileCard from "./UserProfileCard";
import { X } from "lucide-react";

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  isOpenMobile = false,
  onCloseMobile,
}: SidebarProps) {
  const { user } = useAuth();

  return (
    <>
      {/* Backdrop Overlay Hitam Transparan Saat Mobile Sidebar Terbuka */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      <aside
        className={`w-64 h-screen bg-[var(--bg-surface)] border-r border-[var(--border-app)] flex flex-col fixed left-0 top-0 z-50 select-none transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <BrandLogo />
          {/* Tombol Tutup Sidebar untuk Mobile */}
          <button
            onClick={onCloseMobile}
            className="p-2 mr-3 text-[var(--text-muted)] hover:text-[var(--text-main)] md:hidden rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <NavList role={user?.role} onCloseMobile={onCloseMobile} />
        <UserProfileCard />
      </aside>
    </>
  );
}
