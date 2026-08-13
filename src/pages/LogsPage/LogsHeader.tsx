"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";

export default function LogsHeader() {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Audit Logs Sistem
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Pantau riwayat aktivitas dan jejak audit pengelola portal secara
          realtime.
        </p>
      </div>

      <div className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] flex items-center gap-2 text-xs text-[var(--text-muted)] font-medium">
        <ShieldAlert className="w-4 h-4 text-emerald-500" />
        <span>Sistem Keamanan Aktif</span>
      </div>
    </div>
  );
}
