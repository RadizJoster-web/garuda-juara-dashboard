"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArticleEditorPage } from "@/components/editor/ArticleEditorPage";
import { categoriesService } from "@/services/categories.service";
import type { Category } from "@/types/category";

export default function NewArticlePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    categoriesService
      .getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  return (
    <ArticleEditorPage
      mode="create"
      categories={categories}
      onNavigateBack={() => router.push("/dashboard/articles")}
    />
  );
}
