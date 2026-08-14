import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

// GET: Detail Artikel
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
    const userId = String(payload.sub || payload.id);

    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
      include: {
        category: true,
        author: { select: { id: true, name: true, email: true } },
      },
    });

    if (!article) {
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);
    }

    // Enforcement ownership check (Super Admin bebas akses)
    if (payload.role === "ADMIN" && String(article.authorId) !== userId) {
      return errorResponse("Akses ditolak", "FORBIDDEN", 403);
    }

    return successResponse("Detail artikel dimuat", {
      ...article,
      id: article.id.toString(),
      authorId: article.authorId ? article.authorId.toString() : null,
      categoryId: article.categoryId ? article.categoryId.toString() : null,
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

// PUT: Update Artikel
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !["ADMIN", "SUPER_ADMIN"].includes(payload.role)) {
    return errorResponse("Akses ditolak", "FORBIDDEN", 403);
  }

  try {
    const { id } = await params;
    const userId = String(payload.sub || payload.id);

    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
    });

    if (!article) {
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);
    }

    // Cek kepemilikan jika role ADMIN biasa
    if (payload.role === "ADMIN" && String(article.authorId) !== userId) {
      return errorResponse("Bukan milik Anda", "FORBIDDEN", 403);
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

    const updated = await prisma.article.update({
      where: { id: BigInt(id) },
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

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId,
      action: "UPDATE",
      module: "ARTICLES",
      description: `Memperbarui artikel berita: "${updated.title}"`,
      ipAddress: clientIp,
    });

    return successResponse("Artikel berhasil diperbarui", {
      ...updated,
      id: updated.id.toString(),
      authorId: updated.authorId ? updated.authorId.toString() : null,
      categoryId: updated.categoryId ? updated.categoryId.toString() : null,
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

// DELETE: Hapus Artikel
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
    const userId = String(payload.sub || payload.id);

    const article = await prisma.article.findUnique({
      where: { id: BigInt(id) },
    });

    if (!article) {
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);
    }

    if (payload.role === "ADMIN") {
      if (String(article.authorId) !== userId) {
        return errorResponse("Akses ditolak", "FORBIDDEN", 403);
      }
      if (
        article.status === "scheduled" ||
        article.status === "published" ||
        article.status === "archived"
      ) {
        return errorResponse(
          "Admin tidak diizinkan menghapus artikel yang sudah dipublikasi",
          "FORBIDDEN",
          403,
        );
      }
      await prisma.article.delete({ where: { id: BigInt(id) } });
    } else if (payload.role === "SUPER_ADMIN") {
      await prisma.article.update({
        where: { id: BigInt(id) },
        data: { deletedAt: new Date() },
      });
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId,
      action: "DELETE",
      module: "ARTICLES",
      description: `Menghapus artikel berita: "${article.title}"`,
      ipAddress: clientIp,
    });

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
