import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

// GET: Ambil daftar seluruh Pengunjung Publik (role: USER)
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
    const publicUsers = await prisma.user.findMany({
      where: {
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        isVerified: true,
        createdAt: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = publicUsers.map((u: any) => ({
      id: String(u.id),
      name: u.name,
      email: u.email,
      isVerified: Boolean(u.isVerified),
      commentsCount: Number(u._count?.comments ?? 0),
      createdAt: u.createdAt,
    }));

    return successResponse("Daftar pengguna publik berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Public Users Error:", error);
    return errorResponse(
      "Gagal memuat pengguna publik",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
