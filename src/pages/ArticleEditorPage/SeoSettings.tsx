"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { SeoMetadata } from "@/lib/types/article";
import { slugify } from "@/lib/utils/slug";

const SEO_TITLE_RECOMMENDED_MAX = 60;
const META_DESCRIPTION_RECOMMENDED_MAX = 160;

interface SeoSettingsProps {
  seo: SeoMetadata;
  onChange: (seo: SeoMetadata) => void;
  fallbackTitle: string;
  siteUrl?: string;
  slugError?: string;
}

export function SeoSettings({
  seo,
  onChange,
  fallbackTitle,
  siteUrl = "garudajuara.id/berita",
  slugError,
}: SeoSettingsProps) {
  const [expanded, setExpanded] = useState(false);

  const previewTitle = seo.seoTitle.trim() || fallbackTitle || "Judul artikel Anda";
  const previewSlug = seo.slug || slugify(fallbackTitle) || "judul-artikel-anda";

  return (
    <div className="rounded-2xl border border-[var(--border-app)] bg-[var(--bg-surface)]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
          <Search className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          SEO &amp; Pratinjau Pencarian
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[var(--border-app)] px-4 py-4">
          {/* Search preview */}
          <div className="rounded-xl border border-[var(--border-app)] bg-[var(--bg-elevated)] p-3">
            <p className="truncate text-[13px] text-[var(--text-muted)]">
              {siteUrl}/{previewSlug}
            </p>
            <p className="truncate text-base text-[#1a0dab] dark:text-[#8ab4f8]">{previewTitle}</p>
            <p className="line-clamp-2 text-sm text-[var(--text-muted)]">
              {seo.metaDescription.trim() || "Tambahkan meta deskripsi agar tampil menarik di hasil pencarian."}
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="seo-title" className="text-xs font-medium text-[var(--text-muted)]">
                Judul SEO
              </label>
              <span
                className={`text-xs ${
                  seo.seoTitle.length > SEO_TITLE_RECOMMENDED_MAX ? "text-amber-500" : "text-[var(--text-muted)]"
                }`}
              >
                {seo.seoTitle.length}/{SEO_TITLE_RECOMMENDED_MAX}
              </span>
            </div>
            <input
              id="seo-title"
              value={seo.seoTitle}
              onChange={(e) => onChange({ ...seo, seoTitle: e.target.value })}
              placeholder={fallbackTitle || "Judul untuk mesin pencari"}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="meta-description" className="text-xs font-medium text-[var(--text-muted)]">
                Meta Deskripsi
              </label>
              <span
                className={`text-xs ${
                  seo.metaDescription.length > META_DESCRIPTION_RECOMMENDED_MAX
                    ? "text-amber-500"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {seo.metaDescription.length}/{META_DESCRIPTION_RECOMMENDED_MAX}
              </span>
            </div>
            <textarea
              id="meta-description"
              rows={3}
              value={seo.metaDescription}
              onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
              placeholder="Ringkasan singkat yang menarik untuk hasil pencarian"
              className="w-full resize-none bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="slug" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Slug URL
            </label>
            <div className="flex items-center gap-2">
              <span className="hidden shrink-0 text-xs text-[var(--text-muted)] sm:inline">{siteUrl}/</span>
              <input
                id="slug"
                value={seo.slug}
                onChange={(e) =>
                  onChange({ ...seo, slug: e.target.value, slugTouchedManually: true })
                }
                placeholder={slugify(fallbackTitle) || "slug-artikel"}
                aria-invalid={Boolean(slugError)}
                className={`w-full bg-[var(--bg-elevated)] border text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5 ${
                  slugError ? "border-red-500/60" : "border-[var(--border-app)]"
                }`}
              />
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Slug menentukan URL artikel. Gunakan huruf kecil, angka, dan tanda hubung saja.
            </p>
            {slugError && <p className="mt-1 text-xs text-red-500">{slugError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
