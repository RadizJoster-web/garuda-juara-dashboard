import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || payload.role !== "SUPER_ADMIN") {
    return errorResponse(
      "Akses ditolak. Khusus Super Admin.",
      "FORBIDDEN",
      403,
    );
  }

  try {
    const authors = await prisma.user.findMany({
      where: {
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        articles: {
          where: { deletedAt: null, status: "published" },
          select: { viewsCount: true },
        },
      },
    });

    const formatted = authors.map((author) => {
      const totalPublished = author.articles.length;
      const totalViews = author.articles.reduce(
        (acc, curr) => acc + curr.viewsCount,
        0,
      );

      return {
        id: author.id,
        name: author.name,
        email: author.email,
        avatarUrl: author.avatarUrl,
        totalPublished,
        totalViews,
      };
    });

    // Urutkan berdasarkan total views terbanyak
    formatted.sort((a, b) => b.totalViews - a.totalViews);

    return successResponse(
      "Laporan performa penulis berhasil dimuat",
      formatted,
    );
  } catch (error) {
    console.error("Get Top Authors Error:", error);
    return errorResponse(
      "Gagal mengambil laporan penulis",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
