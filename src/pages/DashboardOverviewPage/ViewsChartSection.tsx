"use client";

import React from "react";
import { ViewsChartData } from "@/services/dashboard.service";
import { useAuth } from "@/hooks/useAuth";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ViewsChartSectionProps {
  data?: ViewsChartData[];
  isLoading: boolean;
}

export default function ViewsChartSection({
  data,
  isLoading,
}: ViewsChartSectionProps) {
  const { theme } = useAuth();

  const isDark = theme === "dark";
  const strokeColor = "#e10600";
  const gridColor = isDark ? "#2a2b30" : "#e5e7eb";
  const textColor = isDark ? "#9ca3af" : "#6b7280";

  if (isLoading) {
    return (
      <div className="h-80 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] animate-pulse p-6" />
    );
  }

  return (
    <div className="p-5 md:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-xs">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold font-display text-[var(--text-main)]">
            Tren Pembaca Berita
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Grafik total lalu lintas pembaca dalam 30 hari terakhir
          </p>
        </div>
      </div>

      <div className="h-64 md:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.4} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridColor}
              vertical={false}
            />
            <XAxis
              dataKey="date"
              stroke={textColor}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke={textColor}
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `${val}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? "#1d1e22" : "#ffffff",
                borderColor: isDark ? "#2a2b30" : "#e5e7eb",
                borderRadius: "12px",
                color: isDark ? "#ffffff" : "#111827",
                fontSize: "12px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
              }}
            />
            <Area
              type="monotone"
              dataKey="views"
              stroke={strokeColor}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorViews)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
