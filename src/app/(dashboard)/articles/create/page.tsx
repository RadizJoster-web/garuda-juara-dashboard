import ArticleEditorPage from "@/pages/ArticleEditorPage";

export const metadata = {
  title: "Tulis Artikel Baru | Garuda Juara Dashboard",
};

export default function CreateArticleRoute() {
  return <ArticleEditorPage mode="create" />;
}
