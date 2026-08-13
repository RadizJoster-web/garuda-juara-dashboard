import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !["SUPER_ADMIN", "ADMIN"].includes(payload.role)) {
    return errorResponse("Akses ditolak.", "FORBIDDEN", 403);
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.max(1, parseInt(searchParams.get("limit") || "20"));
  const search = searchParams.get("search") || "";
  const action = searchParams.get("action") || "";
  const moduleParam = searchParams.get("module") || "";
  const skip = (page - 1) * limit;

  try {
    const whereClause: any = {};

    if (action && action !== "ALL") {
      whereClause.action = action;
    }

    if (moduleParam && moduleParam !== "ALL") {
      whereClause.module = moduleParam;
    }

    if (search) {
      whereClause.OR = [
        { description: { contains: search } },
        { action: { contains: search } },
        { module: { contains: search } },
        { adminUser: { name: { contains: search } } },
        { adminUser: { email: { contains: search } } },
      ];
    }

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: whereClause,
        select: {
          id: true,
          action: true,
          module: true,
          description: true,
          createdAt: true,
          adminUser: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: limit,
        skip: skip,
      }),
      prisma.activityLog.count({ where: whereClause }),
    ]);

    const formattedLogs = logs.map((log) => ({
      id: String(log.id),
      action: log.action,
      module: log.module || "SYSTEM",
      description: log.description,
      createdAt: log.createdAt,
      user: log.adminUser
        ? {
            name: log.adminUser.name,
            email: log.adminUser.email,
          }
        : {
            name: "Sistem",
            email: "-",
          },
    }));

    return successResponse("Activity logs berhasil dimuat", {
      logs: formattedLogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get Activity Logs Error:", error);
    return errorResponse(
      "Gagal memuat log aktivitas",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
  