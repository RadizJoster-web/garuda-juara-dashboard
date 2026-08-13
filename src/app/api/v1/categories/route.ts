import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

// GET: Ambil semua kategori
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    const formatted = await Promise.all(
      categories.map(async (c) => {
        let articlesCount = 0;
        try {
          articlesCount = await prisma.article.count({
            where: { categoryId: c.id },
          });
        } catch {
          articlesCount = 0;
        }

        return {
          id: String(c.id),
          name: c.name,
          slug: c.slug,
          articlesCount,
        };
      }),
    );

    return successResponse("Daftar kategori berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Categories Error:", error);
    return errorResponse(
      "Gagal memuat kategori dari database",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

// POST: Tambah Kategori Baru
export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return errorResponse("Unauthorized", "UNAUTHORIZED", 401);

  const payload = await verifyToken(tokenCookie);
  if (!payload || !payload.id) {
    return errorResponse("Token tidak valid", "UNAUTHORIZED", 401);
  }

  try {
    const body = await req.json();
    const { name, slug } = body;

    if (!name || !slug) {
      return errorResponse(
        "Nama dan slug kategori wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    const existing = await prisma.category.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    });

    if (existing) {
      return errorResponse(
        "Nama atau slug kategori sudah digunakan",
        "CONFLICT",
        400,
      );
    }

    const newCategory = await prisma.category.create({
      data: {
        name,
        slug,
      },
    });

    // Tangkap IP Client untuk disimpan di DB
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(payload.id),
      action: "CREATE",
      module: "CATEGORIES",
      description: `Menambahkan kategori baru: "${newCategory.name}"`,
      ipAddress: clientIp,
    }); 

    return successResponse(
      "Kategori berhasil dibuat",
      {
        id: String(newCategory.id),
        name: newCategory.name,
        slug: newCategory.slug,
      },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Create Category Error:", error);
    return errorResponse(
      "Gagal membuat kategori",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
