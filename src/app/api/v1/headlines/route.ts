import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId");

  try {
    const headlines = await prisma.headline.findMany({
      where: {
        ...(categoryId && { categoryId: BigInt(categoryId) }),
      },
      include: {
        category: {
          select: { id: true, name: true, slug: true, maxHeadlines: true },
        },
        article: {
          select: {
            id: true,
            title: true,
            slug: true,
            imageUrl: true,
            publishedAt: true,
            viewsCount: true,
            author: { select: { name: true } },
          },
        },
      },
      orderBy: [{ categoryId: "asc" }, { position: "asc" }],
    });

    const formatted = headlines.map((h) => ({
      id: h.id.toString(),
      position: h.position,
      category: {
        ...h.category,
        id: h.category.id.toString(),
      },
      article: {
        ...h.article,
        id: h.article.id.toString(),
      },
    }));

    return successResponse("Daftar headline berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Headlines Error:", error);
    return errorResponse(
      "Gagal mengambil data headline",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const body = await req.json();
    const { categoryId, articleId } = body;

    if (!categoryId || !articleId) {
      return errorResponse(
        "Category ID dan Article ID wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    const categoryBigInt = BigInt(categoryId);
    const articleBigInt = BigInt(articleId);

    // 1. Cek keberadaan kategori dan batas max_headlines
    const category = await prisma.category.findUnique({
      where: { id: categoryBigInt },
    });

    if (!category) {
      return errorResponse("Kategori tidak ditemukan", "NOT_FOUND", 404);
    }

    // 2. Cek artikel & kualifikasi (harus published & sesuai kategori)
    const article = await prisma.article.findUnique({
      where: { id: articleBigInt },
    });

    if (!article) {
      return errorResponse("Artikel tidak ditemukan", "NOT_FOUND", 404);
    }

    if (article.status !== "published") {
      return errorResponse(
        "Hanya artikel yang berstatus PUBLISHED yang dapat dijadikan headline",
        "INVALID_ARTICLE_STATUS",
        400,
      );
    }

    if (article.categoryId !== categoryBigInt) {
      return errorResponse(
        "Kategori artikel tidak cocok dengan slot kategori headline target",
        "CATEGORY_MISMATCH",
        400,
      );
    }

    // Ownership Enforcement untuk Admin
    if (payload.role === "ADMIN" && article.authorId !== payload.sub) {
      return errorResponse(
        "Admin hanya diizinkan menjadikan artikel miliknya sebagai headline",
        "FORBIDDEN",
        403,
      );
    }

    // 3. Hitung jumlah headline aktif saat ini pada kategori tersebut
    const currentHeadlineCount = await prisma.headline.count({
      where: { categoryId: categoryBigInt },
    });

    if (currentHeadlineCount >= category.maxHeadlines) {
      return errorResponse(
        `Slot headline untuk kategori ${category.name} telah penuh (Maksimal ${category.maxHeadlines} headline).`,
        "SLOT_HEADLINE_FULL",
        400,
      );
    }

    // 4. Masukkan ke slot headline dengan posisi paling akhir
    const newHeadline = await prisma.headline.create({
      data: {
        categoryId: categoryBigInt,
        articleId: articleBigInt,
        position: currentHeadlineCount + 1,
      },
    });

    return successResponse(
      "Artikel berhasil ditetapkan sebagai headline",
      {
        id: newHeadline.id.toString(),
        categoryId: newHeadline.categoryId.toString(),
        articleId: newHeadline.articleId.toString(),
        position: newHeadline.position,
      },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Set Headline Error:", error);
    return errorResponse(
      "Gagal menetapkan headline. Artikel mungkin sudah berada di slot headline.",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
