import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

const PUBLIC_ROUTES = ["/login", "/api/v1/auth/login"];
const SUPER_ADMIN_ONLY_ROUTES = ["/users", "/banners", "/logs", "/categories"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const tokenCookie = req.cookies.get("token")?.value;

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // Jika tidak ada token dan mencoba mengakses rute terproteksi
  if (!tokenCookie && !isPublicRoute) {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  if (tokenCookie) {
    const payload = await verifyToken(tokenCookie);

    // Token tidak valid / expired
    if (!payload && !isPublicRoute) {
      const loginUrl = new URL("/login", req.url);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("token");
      return response;
    }

    // User yang sudah login mencoba mengakses rute /login
    if (payload && isPublicRoute) {
      const overviewUrl = new URL("/", req.url);
      return NextResponse.redirect(overviewUrl);
    }

    // Role-Based Protection: Rute khusus Super Admin
    if (payload && payload.role !== "SUPER_ADMIN") {
      const isSuperAdminRoute = SUPER_ADMIN_ONLY_ROUTES.some((route) =>
        pathname.startsWith(route),
      );

      if (isSuperAdminRoute) {
        const forbiddenUrl = new URL("/", req.url);
        return NextResponse.redirect(forbiddenUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/v1/auth/login).*)"],
};
