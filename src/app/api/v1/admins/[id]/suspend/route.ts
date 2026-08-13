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
    const body = await req.json().catch(() => ({}));
    const { suspendedUntil, suspendReason, durationDays } = body;

    let finalSuspendedUntil = new Date();

    if (suspendedUntil) {
      finalSuspendedUntil = new Date(suspendedUntil);
    } else if (durationDays) {
      finalSuspendedUntil.setDate(
        finalSuspendedUntil.getDate() + Number(durationDays),
      );
    } else {
      // Default penangguhan 1 tahun jika tidak ditentukan
      finalSuspendedUntil.setFullYear(finalSuspendedUntil.getFullYear() + 1);
    }

    const updated = await prisma.adminUser.update({
      where: { id: targetId },
      data: {
        suspendedAt: new Date(),
        suspendedUntil: finalSuspendedUntil,
        suspendReason: suspendReason || "Ditangguhkan oleh Super Admin",
      },
      select: {
        id: true,
        name: true,
        email: true,
        suspendedUntil: true,
        suspendReason: true,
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
      description: `Menangguhkan akun admin ${updated.email} hingga ${finalSuspendedUntil.toLocaleDateString("id-ID")}`,
      ipAddress: clientIp,
    });

    return successResponse("Akun admin berhasil ditangguhkan", {
      ...updated,
      id: String(updated.id),
      isActive: false,
    });
  } catch (error) {
    console.error("Suspend Admin Error:", error);
    return errorResponse(
      "Gagal menangguhkan admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
  