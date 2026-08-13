import { ChevronDown, Loader2 } from "lucide-react";
import type { Category } from "@/lib/types/article";

interface CategorySelectorProps {
  categories: Category[];
  value: string | null;
  onChange: (categoryId: string) => void;
  isLoading?: boolean;
  error?: string;
}

export function CategorySelector({ categories, value, onChange, isLoading, error }: CategorySelectorProps) {
  return (
    <div>
      <label htmlFor="category-select" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
        Kategori
      </label>
      {isLoading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-app)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-muted)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Memuat kategori...
        </div>
      ) : (
        <div className="relative">
          <select
            id="category-select"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            className={`w-full appearance-none bg-[var(--bg-elevated)] border text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5 pr-9 ${
              error ? "border-red-500/60" : "border-[var(--border-app)]"
            }`}
          >
            <option value="" disabled>
              Pilih kategori...
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
        </div>
      )}
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
