import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

const slugify = (text: string) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// GET: Ambil Daftar Artikel
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "ALL";
    const categoryId = searchParams.get("categoryId") || "";

    const skip = (page - 1) * limit;
    const where: any = { deletedAt: null };

    if (search.trim()) {
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } },
      ];
    }

    if (status !== "ALL") {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = BigInt(categoryId);
    }

    const [articles, totalArticles] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true } },
          author: { select: { name: true } },
        },
      }),
      prisma.article.count({ where }),
    ]);

    const totalPages = Math.ceil(totalArticles / limit);

    return NextResponse.json({
      success: true,
      data: articles.map((art) => ({
        ...art,
        id: art.id.toString(),
        authorId: art.authorId ? art.authorId.toString() : null,
        categoryId: art.categoryId ? art.categoryId.toString() : null,
        categoryName: art.category?.name || "Uncategorized",
        authorName: art.author?.name || "Anonim",
      })),
      meta: {
        page,
        limit,
        totalArticles,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get Articles Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil daftar artikel" },
      { status: 500 }
    );
  }
}

// POST: Buat Artikel Baru
export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !["ADMIN", "SUPER_ADMIN"].includes(payload.role)) {
    return errorResponse(
      "Hanya Admin/Penulis yang dapat membuat artikel",
      "FORBIDDEN",
      403
    );
  }

  try {
    const body = await req.json();
    const {
      title,
      slug: reqSlug,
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

    if (!title || !content) {
      return errorResponse(
        "Judul dan konten berita wajib diisi",
        "VALIDATION_ERROR",
        400
      );
    }

    // Auto-generate slug jika tidak dikirim dari frontend
    const finalSlug = reqSlug || `${slugify(title)}-${Date.now().toString().slice(-4)}`;
    const userId = payload.sub || payload.id;

    const newArticle = await prisma.article.create({
      data: {
        title,
        slug: finalSlug,
        excerpt: excerpt || null,
        content,
        imageUrl: imageUrl || null,
        captionImage: captionImage || null,
        categoryId: categoryId ? BigInt(categoryId) : null,
        authorId: userId,
        status: status || "draft",
        publishedAt: publishedAt
          ? new Date(publishedAt)
          : status === "published" || status === "PUBLISHED"
          ? new Date()
          : null,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
      },
    });

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(userId),
      action: "CREATE",
      module: "ARTICLES",
      description: `Membuat artikel berita baru: "${newArticle.title}"`,
      ipAddress: clientIp,
    });

    return successResponse(
      "Artikel berhasil dibuat",
      {
        ...newArticle,
        id: newArticle.id.toString(),
        authorId: newArticle.authorId ? String(newArticle.authorId) : null,
        categoryId: newArticle.categoryId ? String(newArticle.categoryId) : null,
      },
      undefined,
      201
    );
  } catch (error) {
    console.error("Create Article Error:", error);
    return errorResponse(
      "Gagal membuat artikel. Slug mungkin sudah terpakai.",
      "INTERNAL_SERVER_ERROR",
      500
    );
  }
}