"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { articlesService, Article } from "@/services/articles.service";
import type { ArticleStatus } from "@/services/articles.service";
import { categoriesService } from "@/services/categories.service";
import { showToast } from "@/components/ui/Toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import ArticlesStatsSection from "./ArticlesStatsSection";
import ArticlesFilterSection from "./ArticlesFilterSection";
import ArticlesTableSection from "./ArticlesTableSection";
import Pagination from "@/components/ui/Pagination";

type ArticlesStats = {
  totalPublished: number;
  totalDrafts: number;
  totalScheduled: number;
  totalViews: number;
};

export default function ArticlesListPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchLocal, setSearchLocal] = useState("");
  const [searchApiQuery, setSearchApiQuery] = useState("");
  const [status, setStatus] = useState<ArticleStatus | "ALL">("ALL");
  const [categoryId, setCategoryId] = useState("ALL");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Fetch daftar kategori untuk filter dropdown
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories-list"],
    queryFn: categoriesService.getCategories,
  });

  const categories = categoriesResponse?.data || [];

  // Fetch artikel dengan query filter status & categoryId
  const { data: articlesResponse, isLoading: isArticlesLoading } = useQuery({
    queryKey: [
      "articles-list",
      page,
      limit,
      searchApiQuery,
      status,
      categoryId,
    ],
    queryFn: () =>
      articlesService.getArticles({
        page,
        limit,
        search: searchApiQuery,
        status,
        categoryId: categoryId === "ALL" ? undefined : categoryId,
      }),
  });

  const rawArticlesList: Article[] = articlesResponse?.data || [];
  const paginationMeta = articlesResponse?.meta;

  const filteredArticles = useMemo(() => {
    if (!searchLocal.trim()) return rawArticlesList;
    const term = searchLocal.toLowerCase();
    return rawArticlesList.filter(
      (art) =>
        art.title.toLowerCase().includes(term) ||
        (art.excerpt && art.excerpt.toLowerCase().includes(term)),
    );
  }, [rawArticlesList, searchLocal]);

  const handleSearchSubmit = (searchTerm: string) => {
    setSearchLocal(searchTerm);
    setSearchApiQuery(searchTerm);
    setPage(1);
  };

  const calculatedStats = useMemo<ArticlesStats>(() => {
    return rawArticlesList.reduce(
      (acc, article) => {
        if (article.status === "PUBLISHED") acc.totalPublished += 1;
        if (article.status === "DRAFT") acc.totalDrafts += 1;
        if (article.status === "SCHEDULED") acc.totalScheduled += 1;
        acc.totalViews += article.views || 0;
        return acc;
      },
      {
        totalPublished: paginationMeta?.totalArticles || 0,
        totalDrafts: 0,
        totalScheduled: 0,
        totalViews: 0,
      },
    );
  }, [rawArticlesList, paginationMeta]);

  const deleteMutation = useMutation({
    mutationFn: articlesService.deleteArticle,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success(
          "Berhasil Hapus",
          "Artikel telah dihapus dari sistem.",
        );
        queryClient.invalidateQueries({ queryKey: ["articles-list"] });
      } else {
        showToast.error("Gagal Hapus", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const handleDeleteConfirm = async () => {
    if (!pendingDeleteId) return;

    await deleteMutation.mutateAsync(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Manajemen Artikel Berita
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Kelola berita, pantau performa statistik pembaca, dan publikasikan
          artikel terbaru.
        </p>
      </div>

      <ArticlesStatsSection
        stats={calculatedStats}
        isLoading={isArticlesLoading}
      />

      <ArticlesFilterSection
        search={searchLocal}
        onSearchChange={(val) => {
          setSearchLocal(val);
          if (val === "") setSearchApiQuery("");
        }}
        onSearchSubmit={handleSearchSubmit}
        status={status}
        onStatusChange={(newStatus) => {
          setStatus(newStatus);
          setPage(1);
        }}
        categoryId={categoryId}
        onCategoryChange={(newCategory) => {
          setCategoryId(newCategory);
          setPage(1);
        }}
        categories={categories}
      />

      <div className="space-y-4">
        <ArticlesTableSection
          articles={filteredArticles}
          isLoading={isArticlesLoading}
          onDelete={(id) => setPendingDeleteId(id)}
        />

        <Pagination
          meta={paginationMeta}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>

      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        title="Konfirmasi Hapus Artikel"
        description="Artikel yang dihapus akan hilang dari sistem dan tidak dapat dikembalikan."
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.status === "pending"}
      />
    </div>
  );
}
