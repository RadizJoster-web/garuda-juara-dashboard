"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const pathMap: Record<string, string> = {
  articles: "Artikel Berita",
  create: "Buat Baru",
  edit: "Edit Artikel",
  categories: "Kategori",
  headlines: "Headline Manager",
  banners: "Iklan & Banner",
  users: "Pengguna",
  logs: "Audit Logs",
};

export default function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname?.split("/").filter(Boolean);

  return (
    <nav className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
      <Link
        href="/"
        className="flex items-center gap-1 hover:text-[var(--primary)] transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Dashboard</span>
      </Link>

      {segments?.map((segment, index) => {
        const url = `/${segments?.slice(0, index + 1).join("/")}`;
        const isLast = index === segments?.length - 1;
        const label = pathMap[segment] || segment;

        return (
          <React.Fragment key={url}>
            <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />
            {isLast ? (
              <span className="font-semibold text-[var(--text-main)] capitalize">
                {label}
              </span>
            ) : (
              <Link
                href={url}
                className="hover:text-[var(--primary)] transition-colors capitalize"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
