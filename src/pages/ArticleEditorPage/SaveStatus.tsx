import { Check, Loader2, CloudOff, Circle } from "lucide-react";
import type { SaveState } from "@/lib/types/article";

interface SaveStatusProps {
  state: SaveState;
  lastSavedAt?: string | null;
}

const CONFIG: Record<SaveState, { label: string; className: string }> = {
  idle: { label: "", className: "" },
  saving: { label: "Menyimpan...", className: "text-[var(--text-muted)]" },
  saved: { label: "Tersimpan", className: "text-green-500" },
  unsaved: { label: "Perubahan belum disimpan", className: "text-amber-500" },
  error: { label: "Gagal menyimpan", className: "text-red-500" },
};

export function SaveStatus({ state, lastSavedAt }: SaveStatusProps) {
  if (state === "idle") return null;
  const { label, className } = CONFIG[state];

  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium ${className}`} role="status" aria-live="polite">
      {state === "saving" && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {state === "saved" && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      {state === "unsaved" && <Circle className="h-2 w-2 fill-current" aria-hidden="true" />}
      {state === "error" && <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>
        {label}
        {state === "saved" && lastSavedAt && (
          <span className="ml-1 font-normal text-[var(--text-muted)]">
            · {new Date(lastSavedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </span>
    </div>
  );
}
