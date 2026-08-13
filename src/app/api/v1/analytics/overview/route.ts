import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const isSuperAdmin = payload.role === "SUPER_ADMIN";
    const authorFilter = isSuperAdmin ? {} : { authorId: payload.sub };

    // 1. Total Artikel
    const totalArticles = await prisma.article.count({
      where: {
        deletedAt: null,
        ...authorFilter,
      },
    });

    // 2. Total Views
    const aggregateViews = await prisma.article.aggregate({
      where: {
        deletedAt: null,
        ...authorFilter,
      },
      _sum: { viewsCount: true },
    });

    // 3. Stats khusus Super Admin
    let extraStats = {};
    if (isSuperAdmin) {
      const activeBannersCount = await prisma.banner.count({
        where: { isActive: true },
      });
      const partnershipBannersCount = await prisma.banner.count({
        where: { isActive: true, type: "PARTNERSHIP" },
      });
      const googleAdsBannersCount = await prisma.banner.count({
        where: { isActive: true, type: "GOOGLE_ADS" },
      });

      extraStats = {
        activeBannersCount,
        partnershipBannersCount,
        googleAdsBannersCount,
      };
    }

    return successResponse("Overview stats berhasil dimuat", {
      totalArticles,
      totalViews: aggregateViews._sum.viewsCount || 0,
      ...extraStats,
    });
  } catch (error) {
    console.error("Get Overview Stats Error:", error);
    return errorResponse(
      "Gagal mengambil data statistik",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
