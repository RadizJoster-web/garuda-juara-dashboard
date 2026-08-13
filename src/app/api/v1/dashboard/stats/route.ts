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

    // Range tanggal untuk kalkulasi waktu (Hari ini, Minggu ini, Bulan ini)
    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Total Artikel
    const totalArticles = await prisma.article.count({
      where: {
        deletedAt: null,
        ...authorFilter,
      },
    });

    // 2. Total Views All Time
    const aggregateTotalViews = await prisma.article.aggregate({
      where: {
        deletedAt: null,
        ...authorFilter,
      },
      _sum: { viewsCount: true },
    });

    // 3. Views Hari Ini (Dari ArticleAnalytics)
    const viewsToday = await prisma.articleAnalytics.aggregate({
      where: {
        date: { gte: startOfToday },
        ...(isSuperAdmin ? {} : { article: { authorId: payload.sub } }),
      },
      _sum: { views: true },
    });

    // 4. Views Minggu Ini
    const viewsThisWeek = await prisma.articleAnalytics.aggregate({
      where: {
        date: { gte: startOfWeek },
        ...(isSuperAdmin ? {} : { article: { authorId: payload.sub } }),
      },
      _sum: { views: true },
    });

    // 5. Views Bulan Ini
    const viewsThisMonth = await prisma.articleAnalytics.aggregate({
      where: {
        date: { gte: startOfMonth },
        ...(isSuperAdmin ? {} : { article: { authorId: payload.sub } }),
      },
      _sum: { views: true },
    });

    // 6. Top Artikel Trending (Top 5)
    const trendingArticles = await prisma.article.findMany({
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
        category: { select: { name: true, slug: true } },
      },
      orderBy: { viewsCount: "desc" },
      take: 5,
    });

    // 7. Extra Stats khusus Super Admin
    let superAdminStats = {};
    if (isSuperAdmin) {
      const totalActiveBanners = await prisma.banner.count({
        where: { isActive: true },
      });

      const totalPartnershipBanners = await prisma.banner.count({
        where: { isActive: true, type: "PARTNERSHIP" },
      });

      const totalGoogleAdsBanners = await prisma.banner.count({
        where: { isActive: true, type: "GOOGLE_ADS" },
      });

      // Top Kategori Terpopuler
      const popularCategories = await prisma.category.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          _count: {
            select: { articles: true },
          },
        },
        take: 5,
      });

      superAdminStats = {
        banners: {
          totalActive: totalActiveBanners,
          partnership: totalPartnershipBanners,
          googleAds: totalGoogleAdsBanners,
        },
        popularCategories: popularCategories.map((c) => ({
          id: c.id.toString(),
          name: c.name,
          slug: c.slug,
          totalArticles: c._count.articles,
        })),
      };
    }

    const responseData = {
      summary: {
        totalArticles,
        totalViews: aggregateTotalViews._sum.viewsCount || 0,
        viewsToday: viewsToday._sum.views || 0,
        viewsThisWeek: viewsThisWeek._sum.views || 0,
        viewsThisMonth: viewsThisMonth._sum.views || 0,
      },
      trendingArticles: trendingArticles.map((a) => ({
        ...a,
        id: a.id.toString(),
      })),
      ...superAdminStats,
    };

    return successResponse(
      "Data Dashboard Overview berhasil dimuat",
      responseData,
    );
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return errorResponse(
      "Gagal memuat statistik dashboard",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
