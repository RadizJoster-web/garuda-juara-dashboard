import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";
import bcrypt from "bcryptjs";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> },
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

  const resolvedParams = await params;
  const targetId = resolvedParams.id;

  if (!targetId) {
    return errorResponse("ID admin tidak valid", "VALIDATION_ERROR", 400);
  }

  const currentAdminId = payload.id ?? payload.userId ?? payload.sub;
  if (currentAdminId && String(currentAdminId) === String(targetId)) {
    return errorResponse(
      "Tidak dapat menghapus akun Anda sendiri",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { id: targetId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!existingAdmin) {
      return errorResponse("Admin tidak ditemukan", "NOT_FOUND", 404);
    }

    const deletedAdmin = await prisma.adminUser.delete({
      where: { id: targetId },
      select: { id: true, name: true, email: true, role: true },
    });

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(
        currentAdminId || payload.id || payload.userId || payload.sub,
      ),
      action: "DELETE",
      module: "USERS",
      description: `Menghapus akun admin "${deletedAdmin.email}"`,
      ipAddress: clientIp,
    });

    return successResponse("Admin berhasil dihapus", {
      id: String(deletedAdmin.id),
      name: deletedAdmin.name,
      email: deletedAdmin.email,
      role: deletedAdmin.role,
    });
  } catch (error) {
    console.error("Delete Admin Error:", error);
    return errorResponse(
      "Gagal menghapus data admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> },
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

  const resolvedParams = await params;
  const targetId = resolvedParams.id;

  try {
    const body = await req.json();
    const { name, email, password, role } = body;

    const existingAdmin = await prisma.adminUser.findUnique({
      where: { id: targetId },
    });

    if (!existingAdmin) {
      return errorResponse("Admin tidak ditemukan", "NOT_FOUND", 404);
    }

    const updateData: any = { name, email, role };

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedAdmin = await prisma.adminUser.update({
      where: { id: targetId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspendedUntil: true,
      },
    });

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    await createAuditLog({
      userId: String(payload.id),
      action: "UPDATE",
      module: "USERS",
      description: `Mengubah data profil admin "${updatedAdmin.email}"`,
      ipAddress: clientIp,
    });

    return successResponse("Data admin berhasil diperbarui", {
      ...updatedAdmin,
      id: String(updatedAdmin.id),
      isActive:
        !updatedAdmin.suspendedUntil ||
        new Date(updatedAdmin.suspendedUntil) <= new Date(),
    });
  } catch (error) {
    console.error("Update Admin Error:", error);
    return errorResponse(
      "Gagal memperbarui data admin",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
