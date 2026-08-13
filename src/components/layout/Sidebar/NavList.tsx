"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Role } from "@/types/auth";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Pin,
  Image as BannerIcon,
  Users,
  ShieldCog,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  roles: Role[];
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: <LayoutDashboard className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    title: "Artikel Berita",
    href: "/articles",
    icon: <FileText className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    title: "Kategori",
    href: "/categories",
    icon: <FolderTree className="w-5 h-5" />,
    roles: ["SUPER_ADMIN"],
  },
  {
    title: "Headline Manager",
    href: "/headlines",
    icon: <Pin className="w-5 h-5" />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    title: "Iklan & Banner",
    href: "/banners",
    icon: <BannerIcon className="w-5 h-5" />,
    roles: ["SUPER_ADMIN"],
  },
  {
    title: "Pengguna",
    href: "/users",
    icon: <Users className="w-5 h-5" />,
    roles: ["SUPER_ADMIN"],
  },
  {
    title: "Audit Logs",
    href: "/logs",
    icon: <ShieldCog className="w-5 h-5" />,
    roles: ["SUPER_ADMIN"],
  },
];

interface NavListProps {
  role?: Role;
  onCloseMobile?: () => void;
}

export default function NavList({
  role = "ADMIN",
  onCloseMobile,
}: NavListProps) {
  const pathname = usePathname();
  const filteredNavItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
      <div className="px-3 mb-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
        Menu Utama
      </div>
      {filteredNavItems.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onCloseMobile}
            className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-[var(--primary)] text-white font-semibold shadow-md shadow-[var(--primary)]/20"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
            }`}
          >
            {item.icon}
            <span>{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
