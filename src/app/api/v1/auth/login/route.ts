import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse(
        "Email dan password wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    // 1. Cari pengguna di tabel admin_users dengan select spesifik
    const admin = await prisma.adminUser.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        suspendedUntil: true,
        suspendReason: true,
      },
    });

    if (!admin) {
      return errorResponse("Email atau password salah", "UNAUTHORIZED", 401);
    }

    // 2. Cek Validasi Password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return errorResponse("Email atau password salah", "UNAUTHORIZED", 401);
    }

    // 3. Cek Status Penangguhan (Suspend Check)
    if (admin.suspendedUntil) {
      const now = new Date();
      if (new Date(admin.suspendedUntil) > now) {
        return errorResponse(
          `Akun Anda ditangguhkan hingga ${new Date(
            admin.suspendedUntil,
          ).toLocaleString("id-ID")}. Alasan: ${
            admin.suspendReason || "Pelanggaran aturan sistem."
          }`,
          "FORBIDDEN",
          403,
        );
      }
    }

    // 4. Generasi Token Login
    const token = await signToken({
      id: String(admin.id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    // 5. Catat Log Login
    try {
      await prisma.loginHistory.create({
        data: {
          userId: String(admin.id),
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
          userAgent: req.headers.get("user-agent") || "Unknown Browser",
          status: "SUCCESS",
        },
      });

      await createAuditLog({
        userId: String(admin.id),
        action: "LOGIN",
        module: "AUTH",
        description: `Admin ${admin.email} berhasil masuk ke dashboard`,
      });
    } catch (logErr) {
      console.error("Gagal mencatat history login:", logErr);
    }

    // 6. Buat Response Cookie HttpOnly
    const response = successResponse("Login berhasil", {
      user: {
        id: String(admin.id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400, // 24 jam
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return errorResponse(
      "Terjadi kesalahan pada server saat login",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
