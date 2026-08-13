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

export async function GET(req: NextRequest) {
  const admin = await verifySuperAdmin(req);
  if (!admin) {
    return errorResponse(
      "Akses ditolak. Khusus Super Admin.",
      "FORBIDDEN",
      403,
    );
  }

  try {
    const banners = await prisma.banner.findMany({
      include: {
        analytics: {
          select: { impressions: true, clicks: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Kalkulasi Aggregated Impressions, Clicks, dan CTR per Banner
    const formatted = banners.map((b) => {
      const totalImpressions = b.analytics.reduce(
        (acc, curr) => acc + curr.impressions,
        0,
      );
      const totalClicks = b.analytics.reduce(
        (acc, curr) => acc + curr.clicks,
        0,
      );
      const ctr =
        totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

      return {
        id: b.id.toString(),
        title: b.title,
        imageUrl: b.imageUrl,
        targetUrl: b.targetUrl,
        placementId: b.placementId,
        type: b.type,
        googleAdsCode: b.googleAdsCode,
        pageLocation: b.pageLocation,
        size: b.size,
        isActive: b.isActive,
        startDate: b.startDate,
        endDate: b.endDate,
        createdAt: b.createdAt,
        stats: {
          totalImpressions,
          totalClicks,
          ctr: Number(ctr.toFixed(2)),
        },
      };
    });

    return successResponse("Daftar banner iklan berhasil dimuat", formatted);
  } catch (error) {
    console.error("Get Banners Error:", error);
    return errorResponse(
      "Gagal mengambil data banner",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}

export async function POST(req: NextRequest) {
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

    if (!title || !placementId || !type) {
      return errorResponse(
        "Judul, placement ID, dan tipe banner wajib diisi",
        "VALIDATION_ERROR",
        400,
      );
    }

    if (type === "PARTNERSHIP" && (!imageUrl || !targetUrl)) {
      return errorResponse(
        "Banner Partnership wajib memiliki image URL dan target URL",
        "VALIDATION_ERROR",
        400,
      );
    }

    if (type === "GOOGLE_ADS" && !googleAdsCode) {
      return errorResponse(
        "Banner Google Ads wajib melampirkan kode script Google Ads",
        "VALIDATION_ERROR",
        400,
      );
    }

    const newBanner = await prisma.banner.create({
      data: {
        title,
        imageUrl,
        targetUrl,
        placementId,
        type,
        googleAdsCode,
        pageLocation: pageLocation || "HOME",
        size,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return successResponse(
      "Slot banner iklan berhasil dibuat",
      { ...newBanner, id: newBanner.id.toString() },
      undefined,
      201,
    );
  } catch (error) {
    console.error("Create Banner Error:", error);
    return errorResponse(
      "Gagal membuat slot banner iklan",
      "INTERNAL_SERVER_ERROR",
      500,
    );
  }
}
