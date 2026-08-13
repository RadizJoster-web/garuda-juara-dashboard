import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination params dengan default value aman
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "ALL";
    const categoryId = searchParams.get("categoryId") || "";

    const skip = (page - 1) * limit;

    // Filter query dinamis
    const where: any = {};

    if (search.trim()) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { excerpt: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status !== "ALL") {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Query paralel: Ambil data ber-limit + total count untuk pagination meta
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
    return NextResponse.json(
      { success: false, message: "Gagal mengambil daftar artikel" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || payload.role !== "ADMIN") {
    return errorResponse(
      "Hanya Admin/Penulis yang dapat membuat artikel",
      "FORBIDDEN",
      403,
    );
  }

  try {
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

    if (!title || !slug || !content) {
      return errorResponse(
        "Judul, slug, dan konten wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    const newArticle = await prisma.article.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        imageUrl,
        captionImage,
        categoryId: categoryId ? BigInt(categoryId) : null,
        authorId: payload.sub, // Auto bind ke authorId pengguna aktif
        status: status || "draft",
        publishedAt: publishedAt
          ? new Date(publishedAt)
          : status === "published"
            ? new Date()
            : null,
        metaTitle,
        metaDescription,
      },
    });

    return successResponse(
      "Artikel berhasil dibuat",
      { ...newArticle, id: newArticle.id.toString() },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Create Article Error:", error);
    return errorResponse(
      "Gagal membuat artikel. Slug mungkin sudah terpakai.",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
