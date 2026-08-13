"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { headlinesService } from "@/services/headlines.service";
import { categoriesService } from "@/services/categories.service";
import { showToast } from "@/components/ui/Toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import { Pin, Trash2, Image as ImageIcon, Filter } from "lucide-react";

export default function HeadlinesPage() {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Fetch Kategori
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories-list"],
    queryFn: categoriesService.getCategories,
  });

  // Fetch Headline
  const { data: headlinesResponse, isLoading } = useQuery({
    queryKey: ["headlines-list"],
    queryFn: headlinesService.getHeadlines,
  });

  const categories = categoriesResponse?.data || [];
  const headlines = headlinesResponse?.data || [];

  // Filter Lokal Headline berdasarkan Kategori
  const filteredHeadlines = useMemo(() => {
    if (selectedCategory === "ALL") return headlines;
    return headlines.filter((item) => item.categoryName === selectedCategory);
  }, [headlines, selectedCategory]);

  const removeMutation = useMutation({
    mutationFn: headlinesService.removeHeadline,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Pin Dilepas", "Artikel dilepas dari headline.");
        queryClient.invalidateQueries({ queryKey: ["headlines-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const handleDeleteConfirm = async () => {
    if (!pendingDeleteId) return;

    await removeMutation.mutateAsync(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
          Headline Manager
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Atur susunan artikel pilihan yang disematkan sebagai berita utama di
          halaman depan.
        </p>
      </div>

      {/* Filter Berdasarkan Kategori */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] w-fit">
        <Filter className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
        <span className="text-xs font-semibold text-[var(--text-muted)] shrink-0">
          Filter Kategori:
        </span>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
        >
          <option value="ALL">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid Headline Items */}
      {isLoading ? (
        <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
          <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <span className="text-xs text-[var(--text-muted)]">
            Memuat data headline...
          </span>
        </div>
      ) : filteredHeadlines.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
          <Pin className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            {selectedCategory === "ALL"
              ? "Belum Ada Headline Disematkan"
              : `Tidak Ada Headline untuk Kategori "${selectedCategory}"`}
          </h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHeadlines.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] overflow-hidden flex flex-col justify-between shadow-xs hover:border-[var(--primary)]/30 transition-all"
            >
              <div>
                <div className="relative h-44 bg-[var(--bg-elevated)] flex items-center justify-center">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-[var(--text-muted)] opacity-40" />
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white font-bold text-[10px] tracking-wider uppercase shadow-md">
                    Slot #{idx + 1}
                  </span>
                </div>

                <div className="p-5">
                  <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-wider block mb-1">
                    {item.categoryName}
                  </span>
                  <h3 className="text-sm font-bold font-display text-[var(--text-main)] line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div className="p-4 border-t border-[var(--border-app)] bg-[var(--bg-elevated)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--text-muted)]">
                  Headline Utama
                </span>
                <button
                  onClick={() => setPendingDeleteId(item.id)}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Lepas Pin</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        title="Konfirmasi Lepas Pin"
        description="Artikel ini akan dilepas dari headline dan tidak akan tampil di bagian utama."
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={removeMutation.status === "pending"}
      />
    </div>
  );
}
