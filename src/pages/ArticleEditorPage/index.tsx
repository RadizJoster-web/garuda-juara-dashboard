"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import EditorHeader from "./EditorHeader";  
import DocumentCanvas from "./DocumentCanvas";
import EditorSidebar from "./EditorSidebar";
import UnsavedChangesModal from "@/components/ui/UnsavedChangesModal";
import { useArticleForm } from "@/hooks/useArticleForm";
import { articlesService, ArticleStatus } from "@/services/articles.service";

interface ArticleEditorPageProps {
  mode: "create" | "edit";
  articleId?: string;
}

const slugify = (text: string) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export default function ArticleEditorPage({
  mode,
  articleId,
}: ArticleEditorPageProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const {
    formData,
    updateField,
    setFormData,
    hasUnsavedChanges,
    resetUnsavedStatus,
  } = useArticleForm();

  useEffect(() => {
    if (mode === "edit" && articleId) {
      const fetchArticle = async () => {
        try {
          const res = await articlesService.getArticleById(articleId);
          if (res.data) {
            setFormData({
              title: res.data.title || "",
              shortDesc: res.data.excerpt || "",
              content: res.data.content || "",
              imageUrl: res.data.imageUrl || "",
              categoryId: res.data.categoryId
                ? String(res.data.categoryId)
                : "",
              status: res.data.status || "DRAFT",
            });
          }
        } catch (err) {
          console.error("Gagal memuat artikel:", err);
        }
      };
      fetchArticle();
    }
  }, [mode, articleId, setFormData]);

  const handleBackNavigation = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
    } else {
      router.push("/articles");
    }
  };

  const handleSave = async (targetStatus: ArticleStatus) => {
    if (!formData.title.trim()) {
      alert("Judul artikel wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedSlug = `${slugify(formData.title)}-${Date.now().toString().slice(-4)}`;

      // Payload yang dikirim sama persis dengan yang diharapkan Backend
      const payload = {
        title: formData.title,
        slug: generatedSlug,
        excerpt: formData.shortDesc || null,
        content: formData.content,
        imageUrl: formData.imageUrl || null,
        categoryId: formData.categoryId || null,
        status: targetStatus,
      };

      if (mode === "edit" && articleId) {
        await articlesService.updateArticle(articleId, payload);
      } else {
        await articlesService.createArticle(payload);
      }

      resetUnsavedStatus({ ...formData, status: targetStatus });
      router.push("/articles");
    } catch (error) {
      console.error("Gagal menyimpan artikel:", error);
      alert("Gagal menyimpan artikel. Periksa koneksi atau kelengkapan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] p-4 md:p-6">
      <EditorHeader
        mode={mode}
        hasUnsavedChanges={hasUnsavedChanges}
        isSubmitting={isSubmitting}
        onBack={handleBackNavigation}
        onSaveDraft={() => handleSave("DRAFT")}
        onPublish={() => handleSave("PUBLISHED")}
      />

      <div className="mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8 items-start max-w-[1400px]">
        {/* Kanvas Utama Dokumen (Sebelah Kiri) */}
        <div className="xl:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-app)] rounded-3xl shadow-sm py-8 md:py-10 min-h-[750px] w-full">
          <DocumentCanvas
            title={formData.title}
            setTitle={(val) => updateField("title", val)}
            shortDesc={formData.shortDesc}
            setShortDesc={(val) => updateField("shortDesc", val)}
            content={formData.content}
            setContent={(val) => updateField("content", val)}
          />
        </div>

        {/* Sidebar Pengaturan Metadata (Sebelah Kanan) */}
        <div className="xl:col-span-4 sticky top-24 w-full">
          <EditorSidebar
            thumbnail={formData.imageUrl}
            setThumbnail={(val) => updateField("imageUrl", val)}
            categoryId={formData.categoryId}
            setCategoryId={(val) => updateField("categoryId", val)}
            status={formData.status}
          />
        </div>
      </div>

      <UnsavedChangesModal
        isOpen={showUnsavedModal}
        onClose={() => setShowUnsavedModal(false)}
        onDiscard={() => {
          setShowUnsavedModal(false);
          router.push("/articles");
        }}
        onSaveDraft={async () => {
          setShowUnsavedModal(false);
          await handleSave("DRAFT");
        }}
        isSavingDraft={isSubmitting}
      />
    </div>
  );
}
