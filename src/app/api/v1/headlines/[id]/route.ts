import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const headline = await prisma.headline.findUnique({
      where: { id: BigInt(params.id) },
      include: { article: true },
    });

    if (!headline) {
      return errorResponse("Data headline tidak ditemukan", "NOT_FOUND", 404);
    }

    // Checking ownership untuk Admin
    if (payload.role === "ADMIN" && headline.article.authorId !== payload.sub) {
      return errorResponse("Akses ditolak", "FORBIDDEN", 403);
    }

    // Hapus dari slot headline
    await prisma.headline.delete({
      where: { id: BigInt(params.id) },
    });

    return successResponse("Artikel berhasil dicopot dari slot headline");
  } catch (error) {
    console.error("Delete Headline Error:", error);
    return errorResponse(
      "Gagal mencopot headline",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
