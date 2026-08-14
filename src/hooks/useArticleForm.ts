import { useState, useEffect, useCallback } from "react";
import { ArticleStatus } from "@/services/articles.service";

export interface ArticleFormData {
  title: string;
  shortDesc: string;
  content: string;
  imageUrl: string;
  categoryId: string;
  status: ArticleStatus;
}

const defaultState: ArticleFormData = {
  title: "",
  shortDesc: "",
  content: "",
  imageUrl: "",
  categoryId: "",
  status: "DRAFT",
};

export function useArticleForm(initialData?: ArticleFormData) {
  const [formData, setFormData] = useState<ArticleFormData>(
    initialData || defaultState,
  );
  const [baselineData, setBaselineData] = useState<string>(
    JSON.stringify(initialData || defaultState),
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setBaselineData(JSON.stringify(initialData));
    }
  }, [initialData]);

  useEffect(() => {
    const currentString = JSON.stringify(formData);
    setHasUnsavedChanges(currentString !== baselineData);
  }, [formData, baselineData]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const resetUnsavedStatus = useCallback(
    (newData?: ArticleFormData) => {
      const target = newData || formData;
      setBaselineData(JSON.stringify(target));
      setHasUnsavedChanges(false);
    },
    [formData],
  );

  const updateField = <K extends keyof ArticleFormData>(
    field: K,
    value: ArticleFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    formData,
    updateField,
    setFormData,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    resetUnsavedStatus,
  };
}
