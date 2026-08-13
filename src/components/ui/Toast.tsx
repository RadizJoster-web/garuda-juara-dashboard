"use client";

import { toast as sonnerToast } from "sonner";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  ShieldAlert,
} from "lucide-react";
import React from "react";

export type ToastVariant = "success" | "error" | "warning" | "info" | "suspend";

interface ToastOptions {
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const variantStyles: Record<
  ToastVariant,
  {
    icon: React.ReactNode;
    borderColor: string;
    badgeBg: string;
    textColor: string;
  }
> = {
  success: {
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    borderColor: "border-emerald-500/30",
    badgeBg: "bg-emerald-500/10",
    textColor: "text-emerald-300",
  },
  error: {
    icon: <XCircle className="w-5 h-5 text-red-500 shrink-0" />,
    borderColor: "border-red-500/30",
    badgeBg: "bg-red-500/10",
    textColor: "text-red-400",
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    borderColor: "border-amber-500/30",
    badgeBg: "bg-amber-500/10",
    textColor: "text-amber-300",
  },
  info: {
    icon: <Info className="w-5 h-5 text-blue-400 shrink-0" />,
    borderColor: "border-blue-500/30",
    badgeBg: "bg-blue-500/10",
    textColor: "text-blue-300",
  },
  suspend: {
    icon: (
      <ShieldAlert className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
    ),
    borderColor: "border-[var(--color-primary)]/40",
    badgeBg: "bg-[var(--color-primary)]/10",
    textColor: "text-[var(--color-primary)]",
  },
};

export const showToast = {
  custom(
    title: string,
    variant: ToastVariant = "info",
    options?: ToastOptions,
  ) {
    const style = variantStyles[variant];

    sonnerToast.custom(
      (t) => (
        <div
          className={`w-full max-w-md p-4 rounded-xl bg-[var(--color-surface-dark)] border ${style.borderColor} shadow-2xl backdrop-blur-md flex items-start gap-3 transition-all duration-200`}
        >
          <div className={`p-1.5 rounded-lg ${style.badgeBg} mt-0.5`}>
            {style.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-[var(--color-light)]">
              {title}
            </h4>
            {options?.description && (
              <p className={`text-xs mt-1 ${style.textColor} leading-relaxed`}>
                {options.description}
              </p>
            )}
          </div>
          {options?.action && (
            <button
              onClick={() => {
                options.action?.onClick();
                sonnerToast.dismiss(t);
              }}
              className="text-xs font-semibold text-[var(--color-primary)] hover:underline shrink-0 ml-2"
            >
              {options.action.label}
            </button>
          )}
        </div>
      ),
      { duration: options?.duration || 4000 },
    );
  },

  success(title: string, description?: string) {
    this.custom(title, "success", { description });
  },

  error(title: string, description?: string) {
    this.custom(title, "error", { description });
  },

  warning(title: string, description?: string) {
    this.custom(title, "warning", { description });
  },

  info(title: string, description?: string) {
    this.custom(title, "info", { description });
  },

  suspend(title: string, description?: string) {
    this.custom(title, "suspend", { description });
  },
};
