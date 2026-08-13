"use client";

import React from "react";
import Link from "next/link";

export default function BrandLogo() {
  return (
    <div className="flex items-center gap-3 px-6 py-5 border-b border-[var(--border-app)]">
      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--primary)] text-white font-bold text-xl shadow-lg shadow-[var(--primary)]/20">
        GJ
      </div>
      <div className="flex flex-col">
        <Link
          href="/"
          className="font-display font-bold text-lg text-[var(--text-main)] hover:text-[var(--primary)] transition-colors leading-tight"
        >
          Garuda Juara
        </Link>
        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold mt-0.5">
          Admin Portal
        </span>
      </div>
    </div>
  );
}
