import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") || "5");

  try {
    const isSuperAdmin = payload.role === "SUPER_ADMIN";
    const authorFilter = isSuperAdmin ? {} : { authorId: payload.sub };

    const trending = await prisma.article.findMany({
      where: {
        deletedAt: null,
        status: "published",
        ...authorFilter,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        viewsCount: true,
        publishedAt: true,
        category: {
          select: { name: true, slug: true },
        },
        author: {
          select: { name: true },
        },
      },
      orderBy: { viewsCount: "desc" },
      take: limit,
    });

    const formatted = trending.map((item) => ({
      id: item.id.toString(),
      title: item.title,
      slug: item.slug,
      views: item.viewsCount ?? 0,
      categoryName: item.category?.name ?? "Tanpa Kategori",
      authorName: item.author?.name ?? "Anonim",
      publishedAt: item.publishedAt,
    }));

    return successResponse("Artikel trending berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Trending Error:", error);
    return errorResponse(
      "Gagal mengambil artikel trending",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
