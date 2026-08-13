import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) {
    return errorResponse("Unauthorized", "UNAUTHORIZED", 401);
  }

  const payload = await verifyToken(tokenCookie);
  if (!payload || !payload.id) {
    return errorResponse(
      "Token tidak valid atau kedaluwarsa",
      "UNAUTHORIZED",
      401,
    );
  }

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspendedUntil: true,
        createdAt: true,
      },
    });

    if (!admin) {
      return errorResponse("Akun pengguna tidak ditemukan", "NOT_FOUND", 404);
    }

    if (admin.suspendedUntil && new Date(admin.suspendedUntil) > new Date()) {
      return errorResponse("Akun Anda telah ditangguhkan", "FORBIDDEN", 403);
    }

    return successResponse("Data sesi berhasil dimuat", {
      id: String(admin.id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      createdAt: admin.createdAt,
    });
  } catch (error) {
    console.error("Auth Me Exception Error:", error);
    return errorResponse(
      "Gagal memuat profil pengguna",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
