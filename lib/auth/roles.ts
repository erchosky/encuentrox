import { UserRole } from "@/lib/generated/prisma/enums";

/** Anunciantes y administradores pueden publicar y gestionar perfiles. */
export function canManageProfiles(role: UserRole | undefined | null) {
  return role === UserRole.ADVERTISER || role === UserRole.ADMIN;
}

export function isAdmin(role: UserRole | undefined | null) {
  return role === UserRole.ADMIN;
}
