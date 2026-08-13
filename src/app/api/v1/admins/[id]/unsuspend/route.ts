import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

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
  const targetId = resolvedParams.id;

  try {
    const updated = await prisma.adminUser.update({
      where: { id: targetId },
      data: {
        suspendedAt: null,
        suspendedUntil: null,
        suspendReason: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(payload.id),
      action: "UPDATE",
      module: "USERS",
      description: `Membuka penangguhan akun admin ${updated.email}`,
      ipAddress: clientIp,
    });

    return successResponse("Penangguhan akun admin berhasil dicabut", {
      ...updated,
      id: String(updated.id),
      isActive: true,
    });
  } catch (error) {
    console.error("Unsuspend Admin Error:", error);
    return errorResponse(
      "Gagal membuka penangguhan admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
