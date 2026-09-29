import prisma from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { ProfileStatus, ReportStatus, ReviewStatus } from "@/lib/generated/prisma/enums";

const QUEUE_SIZE = 10;

const moderationProfileSelect = {
  id: true,
  displayName: true,
  slug: true,
  isFeatured: true,
  category: { select: { name: true } },
  location: { select: { city: true, zone: true } },
  images: {
    orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
    take: 3,
    select: { id: true, url: true, alt: true },
  },
} satisfies Prisma.ProfileSelect;

export type ModerationProfile = Prisma.ProfileGetPayload<{ select: typeof moderationProfileSelect }>;

function profilesWithStatus(status: ProfileStatus, orderBy: Prisma.ProfileOrderByWithRelationInput) {
  return prisma.profile.findMany({ where: { status }, orderBy, take: QUEUE_SIZE, select: moderationProfileSelect });
}

/**
 * Datos del panel de moderación. Los errores de base de datos se propagan a la
 * pantalla de error: un panel vacío por un fallo ocultaría trabajo pendiente.
 */
export async function getAdminDashboardData() {
  const [
    pendingProfiles,
    approvedProfiles,
    suspendedProfiles,
    counts,
    reviewQueue,
    reports,
    moderationLogs,
  ] = await Promise.all([
    // Un perfil reenviado tras editarlo entra por orden de envío (updatedAt), no de creación.
    profilesWithStatus(ProfileStatus.PENDING, { updatedAt: "asc" }),
    profilesWithStatus(ProfileStatus.APPROVED, { updatedAt: "desc" }),
    profilesWithStatus(ProfileStatus.SUSPENDED, { updatedAt: "desc" }),
    Promise.all([
      prisma.profile.count({ where: { status: ProfileStatus.PENDING } }),
      prisma.profile.count({ where: { status: ProfileStatus.APPROVED } }),
      prisma.review.count({ where: { status: ReviewStatus.PENDING } }),
      prisma.report.count({ where: { status: ReportStatus.OPEN } }),
      prisma.profile.count({ where: { status: ProfileStatus.APPROVED, isFeatured: true } }),
    ]),
    prisma.review.findMany({
      where: { status: ReviewStatus.PENDING },
      orderBy: { createdAt: "asc" },
      take: QUEUE_SIZE,
      select: { id: true, title: true, content: true, rating: true, profile: { select: { displayName: true } } },
    }),
    prisma.report.findMany({
      where: { status: ReportStatus.OPEN },
      orderBy: { createdAt: "asc" },
      take: QUEUE_SIZE,
      select: {
        id: true,
        reason: true,
        details: true,
        profile: { select: { displayName: true, slug: true } },
        review: { select: { title: true } },
      },
    }),
    prisma.moderationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: QUEUE_SIZE,
      select: {
        id: true,
        action: true,
        reason: true,
        createdAt: true,
        admin: { select: { name: true, email: true } },
        profile: { select: { displayName: true } },
        review: { select: { title: true } },
        report: { select: { reason: true } },
      },
    }),
  ]);

  const [pending, approved, pendingReviews, openReports, featured] = counts;

  return {
    pendingProfiles,
    approvedProfiles,
    suspendedProfiles,
    stats: { pending, approved, pendingReviews, openReports, featured },
    reviewQueue,
    reports,
    moderationLogs,
  };
}

export type AdminDashboardData = Awaited<ReturnType<typeof getAdminDashboardData>>;
