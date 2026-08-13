import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";
import bcrypt from "bcryptjs";

interface CustomJWTPayload {
  id?: string;
  userId?: string;
  sub?: string;
}

// GET: Ambil daftar seluruh Tim Editorial dari tabel admin_users
export async function GET(req: NextRequest) {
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
    // 1. Ambil data admin tanpa JOIN artikel langsung (menghindari error collation)
    const admins = await prisma.adminUser.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspendedAt: true,
        suspendedUntil: true,
        suspendReason: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();

    // 2. Format data admin & hitung artikel secara terpisah jika diperlukan
    const formatted = await Promise.all(
      admins.map(async (a) => {
        const isCurrentlySuspended =
          a.suspendedUntil && new Date(a.suspendedUntil) > now;

        // Hitung artikel per admin secara terisolasi & aman
        let articlesCount = 0;
        try {
          articlesCount = await prisma.article.count({
            where: { authorId: a.id },
          });
        } catch {
          articlesCount = 0;
        }

        return {
          id: String(a.id),
          name: a.name,
          email: a.email,
          role: a.role,
          isActive: !isCurrentlySuspended,
          suspendedUntil: a.suspendedUntil,
          suspendReason: a.suspendReason,
          createdAt: a.createdAt,
          articlesCount,
        };
      }),
    );

    return successResponse("Daftar admin berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Admins Error:", error);
    return errorResponse(
      "Gagal memuat data admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

// POST: Tambah akun Admin / Super Admin baru ke tabel admin_users
export async function POST(req: NextRequest) {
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
    const body = await req.json();
    const { name, email, password, role, isActive } = body;

    if (!name || !email || !password) {
      return errorResponse(
        "Nama, email, dan password wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email },
    });
    if (existingAdmin) {
      return errorResponse(
        "Email sudah terdaftar sebagai akun admin",
        "CONFLICT",
        400,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();
    const farFuture = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    const newAdmin = await prisma.adminUser.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN",
        suspendedAt: isActive === false ? now : null,
        suspendedUntil: isActive === false ? farFuture : null,
        suspendReason:
          isActive === false ? "Akun dibuat dalam status nonaktif" : null,
      },
    });

    const customPayload = payload as CustomJWTPayload;
    const adminUserId =
      customPayload.id || customPayload.sub || customPayload.userId;

    if (adminUserId) {
      await createAuditLog({
        userId: String(adminUserId),
        action: "CREATE",
        module: "USERS",
        description: `Menambahkan akun admin baru: "${newAdmin.name}" (${newAdmin.role})`,
      });
    }

    return successResponse(
      "Akun admin berhasil dibuat",
      {
        id: String(newAdmin.id),
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        isActive: isActive !== false,
      },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Create Admin Error:", error);
    return errorResponse(
      "Gagal membuat akun admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
