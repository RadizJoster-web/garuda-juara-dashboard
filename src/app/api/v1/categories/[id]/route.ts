import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

// PUT / PATCH: Update Kategori (Mendukung Name, Slug, & Description)
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !payload.id) {
    return errorResponse("Token tidak valid", "UNAUTHORIZED", 401);
  }

  const resolvedParams = await params;
  const categoryId = BigInt(resolvedParams.id);

  try {
    const body = await req.json();
    const { name, slug, description } = body;

    if (!name || !slug) {
      return errorResponse(
        "Nama dan slug kategori wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    // 1. Cek apakah kategori ada
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      return errorResponse("Kategori tidak ditemukan", "NOT_FOUND", 404);
    }

    // 2. Cek konflik nama atau slug pada kategori lain
    const conflict = await prisma.category.findFirst({
      where: {
        AND: [{ id: { not: categoryId } }, { OR: [{ name }, { slug }] }],
      },
    });

    if (conflict) {
      return errorResponse(
        "Nama atau slug kategori sudah digunakan oleh kategori lain",
        "CONFLICT",
        400,
      );
    }

    // 3. Update Kategori di DB
    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: {
        name,
        slug,
      },
    });

    // 4. Catat Audit Log
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(payload.id),
      action: "UPDATE",
      module: "CATEGORIES",
      description: `Mengubah kategori "${existingCategory.name}" menjadi "${updatedCategory.name}"`,
      ipAddress: clientIp,
    });

    return successResponse("Kategori berhasil diperbarui", {
      id: String(updatedCategory.id),
      name: updatedCategory.name,
      slug: updatedCategory.slug,
      description: description || null,
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    return errorResponse(
      "Gagal memperbarui kategori",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

// DELETE: Hapus Kategori
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> },
) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !payload.id) {
    return errorResponse("Token tidak valid", "UNAUTHORIZED", 401);
  }

  const resolvedParams = await params;
  const categoryId = BigInt(resolvedParams.id);

  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, name: true },
    });

    if (!category) {
      return errorResponse("Kategori tidak ditemukan", "NOT_FOUND", 404);
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(payload.id),
      action: "DELETE",
      module: "CATEGORIES",
      description: `Menghapus kategori: "${category.name}"`,
      ipAddress: clientIp,
    });

    return successResponse("Kategori berhasil dihapus");
  } catch (error) {
    console.error("Delete Category Error:", error);
    return errorResponse(
      "Gagal menghapus kategori",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
