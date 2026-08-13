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

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const limit = Number(searchParams.get("limit") || "20");
  const page = Number(searchParams.get("page") || "1");

  try {
    const whereClause: any = {
      ...(status && { status }),
    };

    const total = await prisma.loginHistory.count({ where: whereClause });

    const histories = await prisma.loginHistory.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    });

    const formatted = histories.map((h) => ({
      id: h.id.toString(),
      ipAddress: h.ipAddress,
      userAgent: h.userAgent,
      status: h.status,
      createdAt: h.createdAt,
      user: h.user,
    }));

    return successResponse("Login histories berhasil dimuat", formatted, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Get Login Histories Error:", error);
    return errorResponse(
      "Gagal memuat login histories",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
