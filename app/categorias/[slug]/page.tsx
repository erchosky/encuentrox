import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileCard } from "@/components/cards/profile-card";
import { Card } from "@/components/ui/card";
import { getCategoryPageData } from "@/lib/profiles/catalog";

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCategoryPageData(slug);
  const category = data.metadata.categories.find((item) => item.slug === slug);

  return {
    title: `${category?.name ?? slug} | EncuentroX`,
    description: `Perfiles aprobados filtrados por la categoría ${category?.name?.toLowerCase() ?? slug}.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const data = await getCategoryPageData(slug);
  const category = data.metadata.categories.find((item) => item.slug === slug);

  if (!category || data.profiles.length === 0) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Categoría</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">{category.name}</h1>
      </div>

      <Card className="p-5">
        <h2 className="text-xl font-bold">Ciudades con perfiles en esta categoría</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {data.cities.map((city) => (
            <Link
              key={city.city}
              href={`/buscar?category=${encodeURIComponent(slug)}&city=${encodeURIComponent(city.city)}&sort=recommended`}
              className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm hover:bg-white/[0.07]"
            >
              {city.city} · {city.count}
            </Link>
          ))}
        </div>
        {data.neighborhoods.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {data.neighborhoods.map((item) => (
              <Link
                key={`${item.city}-${item.neighborhood}`}
                href={`/buscar?category=${encodeURIComponent(slug)}&city=${encodeURIComponent(item.city)}&neighborhood=${encodeURIComponent(item.neighborhood)}&sort=recommended`}
                className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm hover:bg-white/[0.07]"
              >
                {item.neighborhood} · {item.city}
              </Link>
            ))}
          </div>
        ) : null}
        <div className="mt-4">
          <Link href={`/buscar?category=${encodeURIComponent(slug)}&sort=recommended`} className="text-sm font-semibold text-secondary">
            Ver búsqueda completa en esta categoría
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
