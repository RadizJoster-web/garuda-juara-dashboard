import { AlignLeft, Clock3, Hash } from "lucide-react";
import type { Article, ArticleValidationErrors } from "@/lib/types/article";
import { RichTextEditor } from "@/components/editor/RichTextEditor/RichTextEditor";
import { getTextStats } from "@/lib/utils/textStats";

const DESCRIPTION_RECOMMENDED_MAX = 200;

interface DocumentEditorProps {
  article: Article;
  errors: ArticleValidationErrors;
  onUpdate: (patch: Partial<Article>) => void;
}

export function DocumentEditor({ article, errors, onUpdate }: DocumentEditorProps) {
  const stats = getTextStats(article.content);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div>
        <label htmlFor="article-title" className="sr-only">
          Judul artikel
        </label>
        <textarea
          id="article-title"
          rows={1}
          value={article.title}
          onChange={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
            onUpdate({ title: e.target.value });
          }}
          placeholder="Tulis judul berita yang kuat dan jelas..."
          aria-invalid={Boolean(errors.title)}
          className="w-full resize-none overflow-hidden bg-transparent text-3xl font-bold leading-tight text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none sm:text-4xl"
        />
        {errors.title && <p className="mt-1.5 text-sm text-red-500">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="article-description" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Ringkasan / Excerpt
          </span>
          <span className={article.description.length > DESCRIPTION_RECOMMENDED_MAX ? "text-amber-500" : ""}>
            {article.description.length}/{DESCRIPTION_RECOMMENDED_MAX}
          </span>
        </label>
        <textarea
          id="article-description"
          rows={2}
          value={article.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Ringkasan singkat yang akan tampil di halaman utama dan hasil pencarian..."
          className="w-full resize-none bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3.5 py-3"
        />
      </div>

      <div>
        <RichTextEditor content={article.content} onChange={(content) => onUpdate({ content })} />
        {errors.content && <p className="mt-1.5 text-sm text-red-500">{errors.content}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1">
          <Hash className="h-3.5 w-3.5" aria-hidden="true" />
          {stats.words} kata
        </span>
        <span>{stats.characters} karakter</span>
        <span className="flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          {stats.readingTimeMinutes > 0 ? `${stats.readingTimeMinutes} menit baca` : "—"}
        </span>
      </div>
    </div>
  );
}
