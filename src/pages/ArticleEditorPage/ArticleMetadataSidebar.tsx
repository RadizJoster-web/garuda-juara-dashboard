import { CheckCircle2, Clock, Image as ImageIcon, Settings2 } from "lucide-react";
import type { Article, ArticleValidationErrors, Category } from "@/lib/types/article";
import { CategorySelector } from "@/components/editor/CategorySelector";
import { ImageUploader } from "@/components/editor/ImageUploader";
import { SeoSettings } from "@/components/editor/SeoSettings";

interface ArticleMetadataSidebarProps {
  article: Article;
  categories: Category[];
  categoriesLoading: boolean;
  errors: ArticleValidationErrors;
  onUpdate: (patch: Partial<Article>) => void;
}

function SidebarSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border-app)] bg-[var(--bg-surface)] p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

export function ArticleMetadataSidebar({
  article,
  categories,
  categoriesLoading,
  errors,
  onUpdate,
}: ArticleMetadataSidebarProps) {
  return (
    <div className="space-y-4">
      <SidebarSection
        icon={
          article.status === "published" ? (
            <CheckCircle2 className="h-4 w-4 text-green-500" aria-hidden="true" />
          ) : (
            <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
          )
        }
        title="Status Artikel"
      >
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              article.status === "published"
                ? "bg-green-500/10 text-green-600 dark:text-green-400"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            {article.status === "published" ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Terbit
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Draft
              </>
            )}
          </span>
          {article.updatedAt && (
            <span className="text-xs text-[var(--text-muted)]">
              Diperbarui {new Date(article.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
            </span>
          )}
        </div>
      </SidebarSection>

      <SidebarSection icon={<Settings2 className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />} title="Kategori">
        <CategorySelector
          categories={categories}
          value={article.categoryId}
          onChange={(categoryId) => onUpdate({ categoryId })}
          isLoading={categoriesLoading}
          error={errors.categoryId}
        />
      </SidebarSection>

      <SidebarSection icon={<ImageIcon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />} title="Thumbnail">
        <ImageUploader
          value={article.thumbnail}
          onChange={(thumbnail) => onUpdate({ thumbnail })}
          error={errors.thumbnail}
        />
      </SidebarSection>

      <SeoSettings
        seo={article.seo}
        onChange={(seo) => onUpdate({ seo })}
        fallbackTitle={article.title}
        slugError={errors.slug}
      />
    </div>
  );
}
