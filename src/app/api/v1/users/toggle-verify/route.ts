import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

// PATCH: Toggle verifikasi email pengguna publik secara manual oleh Super Admin
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> },
) {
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

  const resolvedParams = await params;
  const targetId = resolvedParams?.id;

  try {
    const existing = await prisma.user.findUnique({
      where: { id: targetId },
      select: { isVerified: true, email: true },
    });

    if (!existing) {
      return errorResponse("Pengguna tidak ditemukan", "NOT_FOUND", 404);
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: {
        isVerified: !existing.isVerified,
      },
    });

    const customPayload = payload as {
      id?: string;
      userId?: string;
      sub?: string;
    };
    const adminUserId =
      customPayload.id || customPayload.sub || customPayload.userId;

    if (adminUserId) {
      await createAuditLog({
        userId: String(adminUserId),
        action: "UPDATE",
        module: "USERS",
        description: `Mengubah status verifikasi email user ${updated.email} menjadi ${updated.isVerified ? "TERVERIFIKASI" : "BELUM VERIFIKASI"}`,
      });
    }

    return successResponse("Status verifikasi pengguna berhasil diperbarui", {
      id: String(updated.id),
      isVerified: updated.isVerified,
    });
  } catch (error) {
    console.error("Toggle Verify Error:", error);
    return errorResponse(
      "Gagal mengubah status verifikasi",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
