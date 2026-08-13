export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  articleCount: number;
  createdAt: string;
}

export interface CategoryPayload {
  name: string;
  slug?: string;
  description?: string;
}

export const categoriesService = {
  async getCategories(): Promise<{ success: boolean; data: Category[] }> {
    const res = await fetch("/api/v1/categories");
    if (!res.ok) throw new Error("Gagal mengambil data kategori");
    return res.json();
  },

  async createCategory(payload: CategoryPayload) {
    const res = await fetch("/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateCategory(id: string, payload: CategoryPayload) {
    const res = await fetch(`/api/v1/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteCategory(id: string) {
    const res = await fetch(`/api/v1/categories/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
