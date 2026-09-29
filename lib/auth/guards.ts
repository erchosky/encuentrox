import { redirect } from "next/navigation";
import { canManageProfiles, isAdmin } from "@/lib/auth/roles";
import { getServerAuthSession } from "@/lib/auth/session";

function toLogin(pathname: string) {
  return `/login?callbackUrl=${encodeURIComponent(pathname)}`;
}

/** Guards para páginas y Server Actions: redirigen en vez de devolver errores. */
export async function requireAuthenticatedUser(pathname: string) {
  const session = await getServerAuthSession();
  if (!session?.user) {
    redirect(toLogin(pathname));
  }
  return session;
}

export async function requireAdvertiserOrAdmin(pathname: string) {
  const session = await requireAuthenticatedUser(pathname);
  if (!canManageProfiles(session.user.role)) {
    redirect("/acceso-denegado");
  }
  return session;
}

export async function requireAdmin(pathname: string) {
  const session = await requireAuthenticatedUser(pathname);
  if (!isAdmin(session.user.role)) {
    redirect("/acceso-denegado");
  }
  return session;
}
