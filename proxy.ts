import { getToken } from "next-auth/jwt";
import { type NextRequest, NextResponse } from "next/server";
import { UserRole } from "@/lib/generated/prisma/enums";

/**
 * Primera barrera de navegación para las zonas privadas. No sustituye a los
 * controles del servidor: páginas, APIs y Server Actions revalidan el rol en la base.
 */
const PROTECTED_AREAS: { prefix: string; roles: readonly UserRole[] }[] = [
  { prefix: "/admin", roles: [UserRole.ADMIN] },
  { prefix: "/dashboard", roles: [UserRole.ADVERTISER, UserRole.ADMIN] },
  { prefix: "/publicar", roles: [UserRole.ADVERTISER, UserRole.ADMIN] },
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const area = PROTECTED_AREAS.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!area) {
    return NextResponse.next();
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (!token.role || !area.roles.includes(token.role)) {
    return NextResponse.redirect(new URL("/acceso-denegado", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/publicar/:path*"],
};
