import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function DELETE(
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
    await prisma.tag.delete({
      where: { id: BigInt(params.id) },
    });

    return successResponse("Tag berhasil dihapus");
  } catch (error) {
    console.error("Delete Tag Error:", error);
    return errorResponse("Gagal menghapus tag", "INTERNAL_SERVER_ERROR", 500);
  }
}
