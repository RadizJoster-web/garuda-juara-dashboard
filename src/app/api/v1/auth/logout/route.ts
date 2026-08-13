import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { successResponse } from "@/lib/api-response";
import { createAuditLog } from "@/lib/audit-logger";

export async function POST(req: NextRequest) {
  const tokenCookie = req.cookies.get("token")?.value;

  if (tokenCookie) {
    const payload = await verifyToken(tokenCookie);
    if (payload?.id) {
      await createAuditLog({
        userId: payload.id,
        action: "LOGOUT",
        module: "AUTH",
        description: `Admin ${payload.email} telah keluar dari sistem`,
      });
    }
  }

  const response = successResponse("Berhasil keluar dari akun");

  // Hapus cookie token
  response.cookies.set("token", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });

  return response;
}
