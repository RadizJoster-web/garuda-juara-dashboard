"use client";

import React from "react";
import { AuditLogItem } from "@/services/logs.service";
import { PlusCircle, Edit, Trash2, LogIn, Activity } from "lucide-react";

interface LogRowItemProps {
  log: AuditLogItem;
}

const actionBadgeStyles: Record<
  string,
  { style: string; icon: React.ReactNode }
> = {
  CREATE: {
    style: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    icon: <PlusCircle className="w-3 h-3" />,
  },
  UPDATE: {
    style: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    icon: <Edit className="w-3 h-3" />,
  },
  DELETE: {
    style: "bg-red-500/10 text-red-500 border-red-500/20",
    icon: <Trash2 className="w-3 h-3" />,
  },
  LOGIN: {
    style: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    icon: <LogIn className="w-3 h-3" />,
  },
  LOGOUT: {
    style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    icon: <Activity className="w-3 h-3" />,
  },
};

export default function LogRowItem({ log }: LogRowItemProps) {
  const badge = actionBadgeStyles[log.action] || actionBadgeStyles.UPDATE;

  return (
    <tr className="hover:bg-[var(--bg-elevated)]/50 transition-colors">
      <td className="px-6 py-4 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
        {log.createdAt
          ? new Date(log.createdAt).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "-"}
      </td>
      <td className="px-6 py-4 font-semibold text-[var(--text-main)]">
        <div className="flex flex-col">
          <span>{log.userName}</span>
          <span className="text-[10px] text-[var(--text-muted)] font-normal">
            {log.userEmail}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span
          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold tracking-wider flex items-center gap-1 w-fit ${badge.style}`}
        >
          {badge.icon}
          {log.action}
        </span>
      </td>
      <td className="px-6 py-4 font-semibold text-[var(--text-muted)] text-[11px]">
        {log.module}
      </td>
      <td className="px-6 py-4 text-[var(--text-main)] max-w-xs truncate">
        {log.description}
      </td>
    </tr>
  );
}
