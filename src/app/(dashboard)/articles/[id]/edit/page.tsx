"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArticleEditorPage } from "@/components/editor/ArticleEditorPage";
import { categoriesService } from "@/services/categories.service";
import { articlesService } from "@/services/articles.service";
import type { Article as ArticleType } from "@/types/article";
import type { Category } from "@/types/category";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default function EditArticlePage({ params }: EditArticlePageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [article, setArticle] = useState<ArticleType | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    Promise.all([
      categoriesService.getCategories(),
      articlesService.getArticleById(id),
    ])
      .then(([categoriesRes, articleRes]) => {
        if (cancelled) return;

        const loadedCategories = categoriesRes.data ?? [];
        setCategories(loadedCategories);
        setArticle(articleRes.data as ArticleType);
        setIsLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
          setArticle(null);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <ArticleEditorPage
      mode="edit"
      initialArticle={article}
      isLoadingInitial={isLoading}
      categories={categories}
      onNavigateBack={() => router.push("/dashboard/articles")}
    />
  );
}
