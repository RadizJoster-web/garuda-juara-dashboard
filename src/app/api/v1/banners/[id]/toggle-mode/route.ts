import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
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

  try {
    const { id: bannerId } = await params;
    const banner = await prisma.banner.findUnique({
      where: { id: BigInt(bannerId) },
    });

    if (!banner) {
      return errorResponse("Banner iklan tidak ditemukan", "NOT_FOUND", 404);
    }

    // Swapping type
    const newType =
      banner.type === "PARTNERSHIP" ? "GOOGLE_ADS" : "PARTNERSHIP";

    const updated = await prisma.banner.update({
      where: { id: BigInt(bannerId) },
      data: { type: newType },
    });

    return successResponse(
      `Tipe penayangan banner berhasil diubah ke ${newType}`,
      {
        id: updated.id.toString(),
        type: updated.type,
      },
    );
  } catch (error) {
    console.error("Toggle Mode Error:", error);
    return errorResponse(
      "Gagal mengubah tipe penayangan banner",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
