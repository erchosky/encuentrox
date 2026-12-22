import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileCard } from "@/components/cards/profile-card";
import { Card } from "@/components/ui/card";
import { findBySlug } from "@/lib/utils";
import { getSearchMetadata, getZonePageData } from "@/lib/profiles/catalog";

type NeighborhoodPageProps = {
  params: Promise<{
    city: string;
    neighborhood: string;
  }>;
};

export async function generateMetadata({ params }: NeighborhoodPageProps): Promise<Metadata> {
  const { city, neighborhood } = await params;
  const metadata = await getSearchMetadata();
  const cityName = findBySlug(metadata.cities, city) ?? city;
  const neighborhoodName = findBySlug(metadata.neighborhoodsByCity[cityName] ?? [], neighborhood) ?? neighborhood;

  return {
    title: `${neighborhoodName}, ${cityName} | EncuentroX`,
    description: `Perfiles aprobados en ${neighborhoodName}, ${cityName}.`,
  };
}

export default async function NeighborhoodZonePage({ params }: NeighborhoodPageProps) {
  const { city, neighborhood } = await params;
  const metadata = await getSearchMetadata();
  const cityName = findBySlug(metadata.cities, city);

  if (!cityName) {
    notFound();
  }

  const neighborhoodName = findBySlug(metadata.neighborhoodsByCity[cityName] ?? [], neighborhood);

  if (!neighborhoodName) {
    notFound();
  }

  const data = await getZonePageData(cityName, neighborhoodName);

  if (data.profiles.length === 0) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Barrio</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">
          {neighborhoodName}, {cityName}
        </h1>
      </div>

      <Card className="p-5">
        <h2 className="text-xl font-bold">Categorías activas en esta zona</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {data.categories.map((category) => (
            <Link
              key={category.slug}
              href={`/buscar?city=${encodeURIComponent(cityName)}&neighborhood=${encodeURIComponent(neighborhoodName)}&category=${encodeURIComponent(category.slug)}&sort=recommended`}
              className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm hover:bg-white/[0.07]"
            >
              {category.name} · {category.count}
            </Link>
          ))}
        </div>
        <div className="mt-4">
          <Link
            href={`/buscar?city=${encodeURIComponent(cityName)}&neighborhood=${encodeURIComponent(neighborhoodName)}&sort=recommended`}
            className="text-sm font-semibold text-secondary"
          >
            Ver búsqueda completa en esta zona
          </Link>
        </div>
      </Card>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data.profiles.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>
    </div>
  );
}
