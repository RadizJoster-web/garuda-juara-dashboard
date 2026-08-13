export interface HeadlineItem {
  id: string;
  articleId: string;
  title: string;
  categoryName: string;
  thumbnailUrl: string | null;
  position: number;
  createdAt: string;
}

export const headlinesService = {
  async getHeadlines(): Promise<{ success: boolean; data: HeadlineItem[] }> {
    const res = await fetch("/api/v1/headlines");
    if (!res.ok) throw new Error("Gagal mengambil data headline");
    return res.json();
  },

  async addHeadline(articleId: string, position: number) {
    const res = await fetch("/api/v1/headlines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId, position }),
    });
    return res.json();
  },

  async removeHeadline(id: string) {
    const res = await fetch(`/api/v1/headlines/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
