import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

async function verifySuperAdmin(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;
  if (!tokenCookie) return null;
  const payload = await verifyToken(tokenCookie);
  if (!payload || payload.role !== "SUPER_ADMIN") return null;
  return payload;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await verifySuperAdmin(req);
  if (!admin) {
    return errorResponse(
      "Akses ditolak. Khusus Super Admin.",
      "FORBIDDEN",
      403,
    );
  }

  try {
    const body = await req.json();
    const {
      title,
      imageUrl,
      targetUrl,
      placementId,
      type,
      googleAdsCode,
      pageLocation,
      size,
      isActive,
      startDate,
      endDate,
    } = body;

    const { id: bannerId } = await params;
    const updatedBanner = await prisma.banner.update({
      where: { id: BigInt(bannerId) },
      data: {
        ...(title && { title }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(targetUrl !== undefined && { targetUrl }),
        ...(placementId && { placementId }),
        ...(type && { type }),
        ...(googleAdsCode !== undefined && { googleAdsCode }),
        ...(pageLocation && { pageLocation }),
        ...(size !== undefined && { size }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(startDate !== undefined && {
          startDate: startDate ? new Date(startDate) : null,
        }),
        ...(endDate !== undefined && {
          endDate: endDate ? new Date(endDate) : null,
        }),
      },
    });

    return successResponse("Banner iklan berhasil diperbarui", {
      ...updatedBanner,
      id: updatedBanner.id.toString(),
    });
  } catch (error) {
    console.error("Update Banner Error:", error);
    return errorResponse(
      "Gagal memperbarui banner iklan",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await verifySuperAdmin(req);
  if (!admin) {
    return errorResponse(
      "Akses ditolak. Khusus Super Admin.",
      "FORBIDDEN",
      403,
    );
  }

  try {
    const { id: bannerId } = await params;
    await prisma.banner.delete({
      where: { id: BigInt(bannerId) },
    });

    return successResponse("Banner iklan berhasil dihapus");
  } catch (error) {
    console.error("Delete Banner Error:", error);
    return errorResponse(
      "Gagal menghapus banner iklan",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
