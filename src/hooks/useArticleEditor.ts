import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  Article,
  ArticleEditorMode,
  ArticleValidationErrors,
  SaveState,
} from "@/lib/types/article";

const emptyArticle = (): Article => ({
  title: "",
  description: "",
  content: "",
  status: "draft",
  categoryId: null,
  thumbnail: null,
  seo: {
    seoTitle: "",
    metaDescription: "",
    slug: "",
  },
});

export function useArticleEditor({
  mode,
  initialArticle,
  isLoadingInitial = false,
}: {
  mode: ArticleEditorMode;
  initialArticle?: Article | null;
  isLoadingInitial?: boolean;
}) {
  const [article, setArticle] = useState<Article>(
    initialArticle ?? emptyArticle(),
  );
  const [errors, setErrors] = useState<ArticleValidationErrors>({});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<
    "success" | "error" | null
  >(null);

  useEffect(() => {
    if (initialArticle) setArticle(initialArticle);
  }, [initialArticle]);

  const isDirty = useMemo(() => {
    if (!initialArticle || isLoadingInitial) return false;
    return JSON.stringify(article) !== JSON.stringify(initialArticle);
  }, [article, initialArticle, isLoadingInitial]);

  const update = useCallback((patch: Partial<Article>) => {
    setArticle((prev) => ({ ...prev, ...patch }));
    setSaveState("unsaved");
  }, []);

  const handleSaveDraft = useCallback(async () => {
    setIsSavingDraft(true);
    setSaveState("saving");
    await new Promise((resolve) => setTimeout(resolve, 300));
    setSaveState("saved");
    setLastSavedAt(new Date().toISOString());
    setIsSavingDraft(false);
    return true;
  }, []);

  const handlePublish = useCallback(async () => {
    setIsPublishing(true);
    setSaveState("saving");
    await new Promise((resolve) => setTimeout(resolve, 400));
    setSaveState("saved");
    setLastSavedAt(new Date().toISOString());
    setPublishFeedback("success");
    setIsPublishing(false);
    return true;
  }, []);

  const clearPublishFeedback = useCallback(() => {
    setPublishFeedback(null);
  }, []);

  return {
    article,
    update,
    errors,
    isDirty,
    saveState,
    lastSavedAt,
    isSavingDraft,
    isPublishing,
    publishFeedback,
    clearPublishFeedback,
    handleSaveDraft,
    handlePublish,
  };
}
