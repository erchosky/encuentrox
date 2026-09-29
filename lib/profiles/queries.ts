import { cache } from "react";
import prisma from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { FeaturedStatus, ImageModerationStatus, ProfileStatus, ReviewStatus } from "@/lib/generated/prisma/enums";
import { NEW_PROFILE_WINDOW_MS } from "@/lib/profiles/constants";
import { mapProfileCard, mapProfileDetail, profileCardSelect, profileDetailSelect } from "@/lib/profiles/mappers";
import { sortProfiles } from "@/lib/profiles/sorting";
import type { HomePageSections, ProfileCardData, ProfileDetailData } from "@/lib/profiles/types";
import { type SearchFilters, type SearchParamsRecord, normalizeSearchFilters } from "@/lib/search/filters";
import { countBy } from "@/lib/utils";

const insensitive = (value: string) => ({ equals: value, mode: "insensitive" as const });
const containsInsensitive = (value: string) => ({ contains: value, mode: "insensitive" as const });

/** Traduce los filtros de búsqueda a un `where` de Prisma. Solo perfiles aprobados. */
export function buildProfileWhere(filters: Partial<SearchFilters> = {}, now = new Date()): Prisma.ProfileWhereInput {
  const and: Prisma.ProfileWhereInput[] = [{ status: ProfileStatus.APPROVED }];

  if (filters.city || filters.neighborhood) {
    and.push({
      location: {
        ...(filters.city ? { city: insensitive(filters.city) } : {}),
        ...(filters.neighborhood ? { zone: insensitive(filters.neighborhood) } : {}),
      },
    });
  }
  if (filters.category) {
    and.push({ category: { slug: filters.category } });
  }
  if (filters.minAge || filters.maxAge) {
    and.push({ age: { gte: filters.minAge, lte: filters.maxAge } });
  }
  if (filters.verified) {
    and.push({ isVerified: true });
  }
  if (filters.hasReviews) {
    and.push({ reviews: { some: { status: ReviewStatus.APPROVED } } });
  }
  if (filters.featured) {
    and.push({
      OR: [
        { isFeatured: true },
        {
          featuredPlacements: {
            some: { status: FeaturedStatus.ACTIVE, startsAt: { lte: now }, endsAt: { gte: now } },
          },
        },
      ],
    });
  }
  if (filters.hasImages) {
    and.push({ images: { some: { moderationStatus: ImageModerationStatus.APPROVED } } });
  }
  if (filters.recentlyPublished) {
    and.push({ publishedAt: { gte: new Date(now.getTime() - NEW_PROFILE_WINDOW_MS) } });
  }
  if (filters.q) {
    // Búsqueda por subcadena; para volumen real conviene full-text search de PostgreSQL.
    and.push({
      OR: [
        { displayName: containsInsensitive(filters.q) },
        { title: containsInsensitive(filters.q) },
        { description: containsInsensitive(filters.q) },
        { category: { name: containsInsensitive(filters.q) } },
        { location: { city: containsInsensitive(filters.q) } },
        { location: { zone: containsInsensitive(filters.q) } },
        { tags: { has: filters.q.toLowerCase() } },
      ],
    });
  }

  return { AND: and };
}

async function getPublicProfileCards(filters?: Partial<SearchFilters>) {
  const now = new Date();
  const profiles = await prisma.profile.findMany({
    select: profileCardSelect,
    where: buildProfileWhere(filters, now),
    orderBy: { createdAt: "desc" },
  });
  return profiles.map((profile) => mapProfileCard(profile, now));
}

export async function searchProfiles(searchParams?: SearchParamsRecord) {
  const filters = normalizeSearchFilters(searchParams);
  const profiles = await getPublicProfileCards(filters);
  return { filters, profiles: sortProfiles(profiles, filters.sort) };
}

/** Ficha pública. Cacheada por petición: la usan `generateMetadata` y la página. */
export const getPublicProfileBySlug = cache(async (slug: string): Promise<ProfileDetailData | null> => {
  const profile = await prisma.profile.findFirst({
    select: profileDetailSelect,
    where: { slug, status: ProfileStatus.APPROVED },
  });
  return profile ? mapProfileDetail(profile) : null;
});

export async function getSimilarProfiles(profile: ProfileDetailData) {
  const candidates = (await getPublicProfileCards({ city: profile.city })).filter((item) => item.slug !== profile.slug);
  const sameCategory = (await getPublicProfileCards({ category: profile.categorySlug })).filter(
    (item) => item.slug !== profile.slug,
  );

  return {
    sameNeighborhood: sortProfiles(
      candidates.filter((item) => item.neighborhood === profile.neighborhood),
      "recommended",
    ).slice(0, 3),
    sameCategory: sortProfiles(sameCategory, "recommended").slice(0, 3),
    bestRatedNearby: sortProfiles(candidates, "rating").slice(0, 3),
  };
}

function groupByNeighborhood(profiles: ProfileCardData[]): HomePageSections["byNeighborhood"] {
  const groups: HomePageSections["byNeighborhood"] = [];
  const byActivity = [...profiles].sort(
    (a, b) => b.reviewsCount - a.reviewsCount || b.contactClickCount - a.contactClickCount,
  );

  for (const profile of byActivity) {
    const group = groups.find((item) => item.city === profile.city && item.neighborhood === profile.neighborhood);
    if (group) {
      if (group.profiles.length < 3) group.profiles.push(profile);
    } else if (groups.length < 4) {
      groups.push({ city: profile.city, neighborhood: profile.neighborhood, profiles: [profile] });
    }
  }

  return groups;
}

export async function getHomePageSections(): Promise<HomePageSections> {
  const profiles = await getPublicProfileCards();

  return {
    featuredMadrid: sortProfiles(
      profiles.filter((profile) => profile.city === "Madrid" && profile.isFeatured),
      "featured",
    ).slice(0, 3),
    bestRated: sortProfiles(profiles, "rating").slice(0, 3),
    newThisWeek: profiles.filter((profile) => profile.isNew).slice(0, 6),
    verified: sortProfiles(profiles.filter((profile) => profile.isVerified), "recommended").slice(0, 6),
    withReviews: sortProfiles(profiles.filter((profile) => profile.reviewsCount > 0), "reviews").slice(0, 6),
    byNeighborhood: groupByNeighborhood(profiles),
    byCategory: countBy(
      profiles,
      (profile) => profile.categorySlug,
      (profile) => ({ slug: profile.categorySlug, name: profile.category }),
    ).slice(0, 6),
  };
}
