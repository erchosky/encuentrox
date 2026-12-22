import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileCard } from "@/components/cards/profile-card";
import { Card } from "@/components/ui/card";
import { findBySlug, slugify } from "@/lib/utils";
import { getSearchMetadata, getZonePageData } from "@/lib/profiles/catalog";

type CityPageProps = {
  params: Promise<{
    city: string;
  }>;
};

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { city } = await params;
  const metadata = await getSearchMetadata();
  const cityName = findBySlug(metadata.cities, city) ?? city;

  return {
    title: `Zonas en ${cityName} | EncuentroX`,
    description: `Perfiles aprobados y navegación interna por barrios de ${cityName}.`,
  };
}

export default async function CityZonePage({ params }: CityPageProps) {
  const { city } = await params;
  const metadata = await getSearchMetadata();
  const cityName = findBySlug(metadata.cities, city);

  if (!cityName) {
    notFound();
  }

  const data = await getZonePageData(cityName);

  if (data.profiles.length === 0) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Zona</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">{cityName}</h1>
      </div>

      <Card className="p-5">
        <h2 className="text-xl font-bold">Barrios y categorías disponibles</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(data.metadata.neighborhoodsByCity[cityName] ?? []).map((neighborhood) => (
            <Link
              key={neighborhood}
              href={`/zonas/${city}/${slugify(neighborhood)}`}
              className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm hover:bg-white/[0.07]"
            >
              {neighborhood}
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {data.categories.map((category) => (
            <Link
              key={category.slug}
              href={`/buscar?city=${encodeURIComponent(cityName)}&category=${encodeURIComponent(category.slug)}&sort=recommended`}
              className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm hover:bg-white/[0.07]"
            >
              {category.name} · {category.count}
            </Link>
          ))}
        </div>
        <div className="mt-4">
          <Link href={`/buscar?city=${encodeURIComponent(cityName)}&sort=recommended`} className="text-sm font-semibold text-secondary">
            Ver búsqueda completa en {cityName}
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
