import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const hashedPassword = await bcrypt.hash("admin123", 10);

    const user = await prisma.user.upsert({
      where: { email: "admin@garudajuara.com" },
      update: {
        password: hashedPassword,
        role: "SUPER_ADMIN",
        isVerified: true,
      },
      create: {
        name: "Super Admin Garuda",
        email: "admin@garudajuara.com",
        password: hashedPassword,
        role: "SUPER_ADMIN",
        isVerified: true,
      },
    });

    return successResponse("Admin berhasil dibuat / di-reset", {
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("Create Admin Error:", error);
    return errorResponse("Gagal membuat admin", "INTERNAL_SERVER_ERROR", 500);
  }
}
