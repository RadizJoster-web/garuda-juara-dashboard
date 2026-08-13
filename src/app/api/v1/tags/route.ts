import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
      },
      orderBy: { name: "asc" },
    });

    const formatted = tags.map((tag: any) => ({
      ...tag,
      id: tag.id.toString(),
    }));

    return successResponse("Daftar tag berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Tags Error:", error);
    return errorResponse(
      "Gagal mengambil data tag",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  try {
    const body = await req.json();
    const { name, slug } = body;

    if (!name || !slug) {
      return errorResponse(
        "Nama dan slug tag wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    const newTag = await prisma.tag.create({
      data: { name, slug },
    });

    return successResponse(
      "Tag berhasil dibuat",
      {
        ...newTag,
        id: newTag.id.toString(),
      },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Create Tag Error:", error);
    return errorResponse(
      "Gagal membuat tag. Slug/Nama mungkin sudah digunakan.",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
