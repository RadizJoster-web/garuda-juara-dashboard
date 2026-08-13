"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmModal({
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  tone = "default",
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isProcessing) onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel, isProcessing]);

  async function handleConfirm() {
    setIsProcessing(true);
    try {
      await onConfirm();
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl">
        <div className="mb-3 flex items-center gap-2.5">
          {tone === "danger" && (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <AlertTriangle className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          )}
          <h2 className="text-base font-semibold text-[var(--text-main)]">{title}</h2>
        </div>
        <p className="text-sm text-[var(--text-muted)]">{description}</p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="rounded-xl border border-[var(--border-app)] px-4 py-2 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isProcessing}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              tone === "danger" ? "bg-red-500 focus:ring-red-500" : "bg-[var(--primary)] focus:ring-[var(--primary)]"
            }`}
          >
            {isProcessing && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
