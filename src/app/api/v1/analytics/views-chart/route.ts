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
  const period = searchParams.get("period") || "7days";
  const startDateParam = searchParams.get("startDate");
  const endDateParam = searchParams.get("endDate");

  let startDate = new Date();
  const endDate = endDateParam ? new Date(endDateParam) : new Date();

  if (startDateParam) {
    startDate = new Date(startDateParam);
  } else if (period === "7days") {
    startDate.setDate(endDate.getDate() - 7);
  } else if (period === "30days") {
    startDate.setDate(endDate.getDate() - 30);
  } else if (period === "year") {
    startDate.setFullYear(endDate.getFullYear() - 1);
  }

  try {
    const isSuperAdmin = payload.role === "SUPER_ADMIN";

    const analyticsData = await prisma.articleAnalytics.groupBy({
      by: ["date"],
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
        ...(isSuperAdmin
          ? {}
          : {
              article: {
                authorId: payload.sub,
              },
            }),
      },
      _sum: {
        views: true,
      },
      orderBy: {
        date: "asc",
      },
    });

    const formatted = analyticsData.map((item: any) => ({
      date: item.date.toISOString().split("T")[0],
      views: item._sum.views || 0,
    }));

    return successResponse("Data grafik views berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Views Chart Error:", error);
    return errorResponse(
      "Gagal mengambil data grafik views",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
