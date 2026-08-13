import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
      include: {
        category: true,
        author: { select: { id: true, name: true, email: true } },
      },
    });

    if (!article)
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);

    // Enforcement ownership check
    if (payload.role === "ADMIN" && article.authorId !== payload.sub) {
      return errorResponse("Akses ditolak", "FORBIDDEN", 403);
    }

    return successResponse("Detail artikel dimuat", {
      ...article,
      id: article.id.toString(),
      categoryId: article.categoryId?.toString() || null,
      category: article.category
        ? { ...article.category, id: article.category.id.toString() }
        : null,
    });
  } catch (error) {
    console.error("Get Article Detail Error:", error);
    return errorResponse(
      "Gagal memuat detail artikel",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || payload.role !== "ADMIN") {
    return errorResponse("Akses ditolak", "FORBIDDEN", 403);
  }

  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
    });

    if (!article || article.authorId !== payload.sub) {
      return errorResponse(
        "Artikel tidak ditemukan atau bukan milik Anda",
        "FORBIDDEN",
        403,
      );
    }

    const body = await req.json();
    const {
      title,
      slug,
      excerpt,
      content,
      imageUrl,
      captionImage,
      categoryId,
      status,
      publishedAt,
      metaTitle,
      metaDescription,
    } = body;

    const { id: articleId } = await params;
    const updated = await prisma.article.update({
      where: { id: BigInt(articleId) },
      data: {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(excerpt !== undefined && { excerpt }),
        ...(content && { content }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(captionImage !== undefined && { captionImage }),
        ...(categoryId !== undefined && {
          categoryId: categoryId ? BigInt(categoryId) : null,
        }),
        ...(status && { status }),
        ...(publishedAt !== undefined && {
          publishedAt: publishedAt ? new Date(publishedAt) : null,
        }),
        ...(metaTitle !== undefined && { metaTitle }),
        ...(metaDescription !== undefined && { metaDescription }),
      },
    });

    return successResponse("Artikel berhasil diperbarui", {
      ...updated,
      id: updated.id.toString(),
    });
  } catch (error) {
    console.error("Update Article Error:", error);
    return errorResponse(
      "Gagal memperbarui artikel",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
    });

    if (!article)
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);

    // Rule: Admin hanya boleh menghapus draf miliknya
    if (payload.role === "ADMIN") {
      if (article.authorId !== payload.sub) {
        return errorResponse("Akses ditolak", "FORBIDDEN", 403);
      }
      if (article.status !== "draft") {
        return errorResponse(
          "Admin tidak diizinkan menghapus artikel yang sudah dipublikasi",
          "FORBIDDEN",
          403,
        );
      }
      await prisma.article.delete({ where: { id: BigInt(id) } });
    } else if (payload.role === "SUPER_ADMIN") {
      // Rule: Super Admin melakukan Soft Delete
      await prisma.article.update({
        where: { id: BigInt(id) },
        data: { deletedAt: new Date() },
      });
    }

    return successResponse("Artikel berhasil dihapus");
  } catch (error) {
    console.error("Delete Article Error:", error);
    return errorResponse(
      "Gagal menghapus artikel",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
