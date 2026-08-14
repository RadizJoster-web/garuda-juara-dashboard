import ArticleEditorPage from "@/pages/ArticleEditorPage";

export const metadata = {
  title: "Edit Artikel | Garuda Juara Dashboard",
};

interface EditArticleRouteProps {
  params: { id: string } | Promise<{ id: string }>;
}

export default async function EditArticleRoute({ params }: EditArticleRouteProps) {
  const resolvedParams = await params;

  return (
    <ArticleEditorPage
      mode="edit"
      articleId={resolvedParams.id}
    />
  );
}