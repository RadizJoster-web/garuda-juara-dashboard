import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(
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
    const { id } = await params;
    const restored = await prisma.article.update({
      where: { id: BigInt(id) },
      data: { deletedAt: null },
    });

    return successResponse("Artikel berhasil dipulihkan", {
      ...restored,
      id: restored.id.toString(),
    });
  } catch (error) {
    console.error("Restore Article Error:", error);
    return errorResponse(
      "Gagal memulihkan artikel",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
