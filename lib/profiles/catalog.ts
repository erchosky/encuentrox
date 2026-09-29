import { cache } from "react";
import prisma from "@/lib/db/prisma";
import { ProfileStatus } from "@/lib/generated/prisma/enums";
import { searchProfiles } from "@/lib/profiles/queries";
import type { CategoryCount, CityCount, NeighborhoodCount, SearchMetadata } from "@/lib/profiles/types";
import { countBy } from "@/lib/utils";

const byCount = <T extends { count: number }>(a: T, b: T) => b.count - a.count;
const byName = (a: string, b: string) => a.localeCompare(b, "es");

/** Recuentos de perfiles aprobados por categoría y por ubicación, agregados en la base. */
async function getApprovedCounts() {
  const where = { status: ProfileStatus.APPROVED };
  const [categories, byCategory, byLocation] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } }),
    prisma.profile.groupBy({ by: ["categoryId"], where, _count: { _all: true } }),
    prisma.profile.groupBy({ by: ["locationId"], where, _count: { _all: true } }),
  ]);

  const locations = await prisma.location.findMany({
    where: { id: { in: byLocation.map((item) => item.locationId) } },
    select: { id: true, city: true, zone: true },
  });
  const locationById = new Map(locations.map((location) => [location.id, location]));
  const categoryCount = new Map(byCategory.map((item) => [item.categoryId, item._count._all]));

  const neighborhoods: NeighborhoodCount[] = byLocation.flatMap((item) => {
    const location = locationById.get(item.locationId);
    return location ? [{ city: location.city, neighborhood: location.zone, count: item._count._all }] : [];
  });

  const categoryCounts: CategoryCount[] = categories
    .map((category) => ({ slug: category.slug, name: category.name, count: categoryCount.get(category.id) ?? 0 }))
    .filter((category) => category.count > 0)
    .sort(byCount);

  const cityCounts: CityCount[] = [...neighborhoods.reduce((totals, item) => {
    totals.set(item.city, (totals.get(item.city) ?? 0) + item.count);
    return totals;
  }, new Map<string, number>())].map(([city, count]) => ({ city, count })).sort(byCount);

  return { categories, categoryCounts, cityCounts, neighborhoods: neighborhoods.sort(byCount) };
}

/** Metadatos de búsqueda; `cache` evita repetir las consultas dentro de la misma petición. */
export const getSearchMetadata = cache(async (): Promise<SearchMetadata> => {
  const { categories, categoryCounts, cityCounts, neighborhoods } = await getApprovedCounts();

  const neighborhoodsByCity: Record<string, string[]> = {};
  for (const item of neighborhoods) {
    (neighborhoodsByCity[item.city] ??= []).push(item.neighborhood);
  }
  for (const list of Object.values(neighborhoodsByCity)) {
    list.sort(byName);
  }

  return {
    categories: categories.map(({ slug, name }) => ({ slug, name })),
    cities: Object.keys(neighborhoodsByCity).sort(byName),
    neighborhoodsByCity,
    popularCategories: categoryCounts.slice(0, 6),
    popularCities: cityCounts.slice(0, 6),
    popularNeighborhoods: neighborhoods.slice(0, 6),
  };
});

/** Todas las ciudades con perfiles, cada una con sus barrios más activos. */
export async function getZonesIndexData() {
  const { cityCounts, neighborhoods } = await getApprovedCounts();
  return cityCounts.map((city) => ({
    ...city,
    neighborhoods: neighborhoods.filter((item) => item.city === city.city).slice(0, 6),
  }));
}

export async function getZonePageData(city: string, neighborhood?: string) {
  const [metadata, { profiles }] = await Promise.all([
    getSearchMetadata(),
    searchProfiles({ city, ...(neighborhood ? { neighborhood } : {}), sort: "recommended" }),
  ]);

  return {
    metadata,
    profiles,
    categories: countBy(
      profiles,
      (profile) => profile.categorySlug,
      (profile) => ({ slug: profile.categorySlug, name: profile.category }),
    ),
  };
}

/** Todas las categorías con perfiles aprobados. */
export async function getCategoriesIndexData() {
  const { categoryCounts } = await getApprovedCounts();
  return categoryCounts;
}

export async function getCategoryPageData(slug: string) {
  const [metadata, { profiles }] = await Promise.all([
    getSearchMetadata(),
    searchProfiles({ category: slug, sort: "recommended" }),
  ]);

  return {
    metadata,
    profiles,
    cities: countBy(
      profiles,
      (profile) => profile.city,
      (profile) => ({ city: profile.city }),
    ),
    neighborhoods: countBy(
      profiles,
      (profile) => `${profile.city}::${profile.neighborhood}`,
      (profile) => ({ city: profile.city, neighborhood: profile.neighborhood }),
    ).slice(0, 12),
  };
}
