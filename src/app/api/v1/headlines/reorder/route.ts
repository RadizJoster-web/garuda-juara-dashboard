import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function PUT(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);
    
  try {
    const body = await req.json();
    // Expected payload: { items: [ { id: "1", position: 1 }, { id: "2", position: 2 } ] }
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(
        "Payload urutan tidak valid",
        "VALIDATION_ERROR",
        400,
      );
    }

    // Jalankan update posisi dalam satu transaksi database
    await prisma.$transaction(
      items.map((item: { id: string; position: number }) =>
        prisma.headline.update({
          where: { id: BigInt(item.id) },
          data: { position: Number(item.position) },
        }),
      ),
    );

    return successResponse("Urutan headline berhasil diperbarui");
  } catch (error) {
    console.error("Reorder Headline Error:", error);
    return errorResponse(
      "Gagal memperbarui urutan headline",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
