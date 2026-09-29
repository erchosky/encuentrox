import prisma from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { ContactClickType, ImageModerationStatus, ProfileStatus, ReviewStatus } from "@/lib/generated/prisma/enums";
import { countBy } from "@/lib/utils";

const ownerProfileSelect = {
  id: true,
  slug: true,
  displayName: true,
  age: true,
  status: true,
  isFeatured: true,
  description: true,
  reviewCount: true,
  _count: { select: { images: { where: { moderationStatus: { not: ImageModerationStatus.REJECTED } } } } },
  category: { select: { name: true } },
  location: { select: { city: true, zone: true } },
  moderationLogs: { orderBy: { createdAt: "desc" }, take: 1, select: { reason: true } },
  reviews: {
    where: { status: ReviewStatus.APPROVED },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      rating: true,
      title: true,
      content: true,
      author: { select: { name: true } },
      reply: { select: { content: true } },
    },
  },
} satisfies Prisma.ProfileSelect;

export type OwnerProfile = Prisma.ProfileGetPayload<{ select: typeof ownerProfileSelect }>;

/** Perfiles y métricas del anunciante. Cada cuenta ve solo sus propios perfiles. */
export async function getOwnerDashboardData(ownerId: string) {
  const ownProfiles = { ownerId };
  const clicks = (type: ContactClickType) => prisma.contactClick.count({ where: { type, profile: ownProfiles } });

  const [profiles, views, whatsapp, phone, email, unansweredReviews] = await Promise.all([
    prisma.profile.findMany({ where: ownProfiles, orderBy: { createdAt: "desc" }, select: ownerProfileSelect }),
    prisma.profileView.count({ where: { profile: ownProfiles } }),
    clicks(ContactClickType.WHATSAPP),
    clicks(ContactClickType.PHONE),
    clicks(ContactClickType.EMAIL),
    prisma.review.findMany({
      where: { status: ReviewStatus.APPROVED, reply: { is: null }, profile: ownProfiles },
      select: { profileId: true },
    }),
  ]);

  const pendingRepliesByProfile = Object.fromEntries(
    countBy(
      unansweredReviews,
      (review) => review.profileId,
      (review) => ({ profileId: review.profileId }),
    ).map((item) => [item.profileId, item.count]),
  ) as Record<string, number>;

  return {
    profiles,
    pendingRepliesByProfile,
    stats: {
      views,
      whatsapp,
      phone,
      email,
      pendingReplies: unansweredReviews.length,
      pendingModeration: profiles.filter((profile) => profile.status === ProfileStatus.PENDING).length,
    },
  };
}

/** Consejos accionables según el estado de los perfiles. */
export function buildRecommendations(profiles: OwnerProfile[], pendingRepliesByProfile: Record<string, number>) {
  return [
    profiles.some((profile) => profile._count.images < 3)
      ? "Completa tu galería en los perfiles con menos de 3 imágenes."
      : null,
    Object.values(pendingRepliesByProfile).some((count) => count > 0)
      ? "Responde las reviews aprobadas pendientes para reforzar la confianza."
      : null,
    profiles.some((profile) => profile.description.trim().length < 160)
      ? "Amplía las descripciones cortas para aparecer mejor en las búsquedas."
      : null,
    profiles.some((profile) => profile.status === ProfileStatus.PENDING)
      ? "Tienes perfiles pendientes de moderación."
      : null,
    profiles.some((profile) => profile.status === ProfileStatus.REJECTED)
      ? "Algún perfil fue rechazado: revisa el motivo, edítalo y vuelve a enviarlo."
      : null,
  ].filter((item): item is string => item !== null);
}
