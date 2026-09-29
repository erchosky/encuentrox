import type { Prisma } from "@/lib/generated/prisma/client";
import { FeaturedStatus, ImageModerationStatus, ReviewStatus } from "@/lib/generated/prisma/enums";
import { FALLBACK_PROFILE_IMAGE_URL, NEW_PROFILE_WINDOW_MS } from "@/lib/profiles/constants";
import type { ProfileCardData, ProfileDetailData } from "@/lib/profiles/types";

const approvedImagesSelect = {
  where: { moderationStatus: ImageModerationStatus.APPROVED },
  select: { url: true, alt: true, isPrimary: true, order: true },
  orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
} satisfies Prisma.Profile$imagesArgs;

const activePlacementsSelect = {
  where: { status: FeaturedStatus.ACTIVE },
  select: { startsAt: true, endsAt: true },
} satisfies Prisma.Profile$featuredPlacementsArgs;

/** Campos necesarios para una tarjeta del catálogo. */
export const profileCardSelect = {
  id: true,
  slug: true,
  displayName: true,
  age: true,
  title: true,
  description: true,
  ratingAverage: true,
  reviewCount: true,
  publishedAt: true,
  lastActiveAt: true,
  isVerified: true,
  isFeatured: true,
  tags: true,
  createdAt: true,
  _count: { select: { views: true, contactClicks: true } },
  // Solo interesa saber si respondió alguna review aprobada.
  reviews: {
    where: { status: ReviewStatus.APPROVED, reply: { isNot: null } },
    take: 1,
    select: { id: true },
  },
  category: { select: { slug: true, name: true } },
  location: { select: { city: true, zone: true } },
  images: approvedImagesSelect,
  featuredPlacements: activePlacementsSelect,
} satisfies Prisma.ProfileSelect;

/** Campos de la ficha pública completa. */
export const profileDetailSelect = {
  ...profileCardSelect,
  contactWhatsapp: true,
  contactPhone: true,
  contactEmail: true,
  location: { select: { city: true, zone: true, latitude: true, longitude: true } },
  reviews: {
    where: { status: ReviewStatus.APPROVED },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      rating: true,
      title: true,
      content: true,
      createdAt: true,
      author: { select: { name: true } },
      reply: { select: { content: true, createdAt: true } },
    },
  },
} satisfies Prisma.ProfileSelect;

type ProfileCardRecord = Prisma.ProfileGetPayload<{ select: typeof profileCardSelect }>;
type ProfileDetailRecord = Prisma.ProfileGetPayload<{ select: typeof profileDetailSelect }>;

function hasActivePlacement(placements: Array<{ startsAt: Date; endsAt: Date }>, now: Date) {
  return placements.some((placement) => placement.startsAt <= now && placement.endsAt >= now);
}

export function mapProfileCard(
  profile: ProfileCardRecord | ProfileDetailRecord,
  now = new Date(),
): ProfileCardData {
  const publishedAt = profile.publishedAt?.toISOString() ?? null;
  const referenceDate = profile.publishedAt ?? profile.createdAt;
  // `images` ya viene filtrado a las aprobadas (a diferencia de `_count`, que contaría todas).
  const approvedImages = profile.images.length;

  return {
    id: profile.id,
    slug: profile.slug,
    displayName: profile.displayName,
    age: profile.age,
    title: profile.title,
    description: profile.description,
    city: profile.location.city,
    neighborhood: profile.location.zone,
    category: profile.category.name,
    categorySlug: profile.category.slug,
    image: profile.images[0]?.url ?? FALLBACK_PROFILE_IMAGE_URL,
    isVerified: profile.isVerified,
    isFeatured: profile.isFeatured || hasActivePlacement(profile.featuredPlacements, now),
    rating: profile.ratingAverage,
    reviewsCount: profile.reviewCount,
    viewCount: profile._count.views,
    contactClickCount: profile._count.contactClicks,
    hasImages: approvedImages > 0,
    hasReviews: profile.reviewCount > 0,
    // En la tarjeta las reviews ya vienen filtradas a las respondidas; en la ficha
    // vienen todas las aprobadas y hay que mirar si tienen respuesta.
    respondsToReviews: profile.reviews.some((review) => !("reply" in review) || review.reply !== null),
    galleryComplete: approvedImages >= 3,
    isNew: referenceDate.getTime() >= now.getTime() - NEW_PROFILE_WINDOW_MS,
    tags: profile.tags,
    createdAt: profile.createdAt.toISOString(),
    publishedAt,
    lastActiveAt: profile.lastActiveAt?.toISOString() ?? null,
  };
}

export function mapProfileDetail(profile: ProfileDetailRecord, now = new Date()): ProfileDetailData {
  return {
    ...mapProfileCard(profile, now),
    images: profile.images.map((image) => ({
      url: image.url,
      alt: image.alt ?? `${profile.displayName} imagen`,
    })),
    whatsapp: profile.contactWhatsapp,
    phone: profile.contactPhone,
    email: profile.contactEmail,
    latitude: profile.location.latitude,
    longitude: profile.location.longitude,
    reviews: profile.reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      title: review.title,
      content: review.content,
      authorName: review.author?.name ?? "Miembro verificado",
      createdAt: review.createdAt.toISOString(),
      reply: review.reply
        ? { content: review.reply.content, createdAt: review.reply.createdAt.toISOString() }
        : null,
    })),
  };
}
