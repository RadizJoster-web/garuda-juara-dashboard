"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import {
  categoriesService,
  Category,
  CategoryPayload,
} from "@/services/categories.service";
import { showToast } from "@/components/ui/Toast";
import CategoryModal from "./CategoryModal";
import {
  Plus,
  Search,
  FolderTree,
  Edit2,
  Trash2,
  FileText,
} from "lucide-react";

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const { data: categoriesResponse, isLoading } = useQuery({
    queryKey: ["categories-list"],
    queryFn: categoriesService.getCategories,
  });

  const categoriesList = categoriesResponse?.data || [];

  // Filter Lokal untuk Kategori
  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categoriesList;
    return categoriesList.filter((cat) =>
      cat.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [categoriesList, search]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: categoriesService.createCategory,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Kategori baru berhasil dibuat.");
        queryClient.invalidateQueries({ queryKey: ["categories-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CategoryPayload }) =>
      categoriesService.updateCategory(id, payload),
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Kategori berhasil diperbarui.");
        queryClient.invalidateQueries({ queryKey: ["categories-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: categoriesService.deleteCategory,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil Hapus", "Kategori telah dihapus.");
        queryClient.invalidateQueries({ queryKey: ["categories-list"] });
      } else {
        showToast.error(
          "Gagal Hapus",
          res.message || "Gagal menghapus kategori.",
        );
      }
    },
  });

  const handleSave = async (payload: CategoryPayload) => {
    if (selectedCategory) {
      await updateMutation.mutateAsync({ id: selectedCategory.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleDelete = (id: string, count: number) => {
    if (count > 0) {
      showToast.warning(
        "Tolak Hapus",
        `Kategori ini masih memiliki ${count} artikel terkait.`,
      );
      return;
    }
    setPendingDeleteId(id);
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDeleteId) return;

    await deleteMutation.mutateAsync(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header Page */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-[var(--text-main)]">
            Manajemen Kategori
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Kelola pengelompokan rubrik berita olahraga Garuda Juara.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedCategory(null);
            setIsModalOpen(true);
          }}
          className="py-2.5 px-4 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs shadow-[var(--primary)]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="relative max-w-xs">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama kategori..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {/* Table Section */}
      {isLoading ? (
        <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
          <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <span className="text-xs text-[var(--text-muted)]">
            Memuat daftar kategori...
          </span>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] text-center">
          <FolderTree className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            Tidak ada kategori ditemukan
          </h3>
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--text-main)]">
              <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-app)] uppercase text-[10px] font-semibold text-[var(--text-muted)] tracking-wider">
                <tr>
                  <th className="px-6 py-4">Nama Kategori</th>
                  <th className="px-6 py-4">Slug</th>
                  <th className="px-6 py-4">Total Artikel</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-app)]">
                {filteredCategories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-[var(--bg-elevated)]/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-[var(--text-main)]">
                      {cat.name}
                    </td>
                    <td className="px-6 py-4 font-mono text-[var(--text-muted)]">
                      /{cat.slug}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[11px] font-bold text-[var(--text-main)] flex items-center gap-1.5 w-fit">
                        <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                        {cat.articleCount ?? 0} Artikel
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedCategory(cat);
                            setIsModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id, cat.articleCount)}
                          className="p-1.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CategoryModal
        isOpen={isModalOpen}
        category={selectedCategory}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        title="Konfirmasi Hapus Kategori"
        description="Kategori yang dihapus akan hilang dari sistem dan tidak dapat dikembalikan."
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.status === "pending"}
      />
    </div>
  );
}
