import { Compass, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { CategoryGrid } from "@/components/home/category-grid";
import { NeighborhoodExplorer } from "@/components/home/neighborhood-explorer";
import { HomeProfileSection } from "@/components/home/profile-section";
import { QuickAction, QuickLinksGroup } from "@/components/home/quick-links";
import { SearchBar } from "@/components/search/search-bar";
import { Badge } from "@/components/ui/badge";
import { slugify } from "@/lib/utils";
import { getSearchMetadata } from "@/lib/profiles/catalog";
import { getHomePageSections } from "@/lib/profiles/queries";

export default async function HomePage() {
  const [sections, searchMetadata] = await Promise.all([
    getHomePageSections(),
    getSearchMetadata(),
  ]);

  return (
    <div>
      <section className="container-page py-10 md:py-16">
        <div className="mx-auto max-w-6xl rounded-[2.5rem] border border-white/10 bg-[linear-gradient(135deg,rgba(225,29,72,0.16),rgba(15,23,42,0.88))] px-5 py-8 shadow-premium md:px-10 md:py-12">
          <div className="text-center">
            <Badge variant="featured">Directorio +18 moderado</Badge>
            <h1 className="mx-auto mt-5 max-w-5xl text-4xl font-black tracking-tight md:text-7xl">
              Descubre perfiles, bienestar, eventos y locales con filtros reales
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-white/70 md:text-base">
              Solo perfiles aprobados, ubicación aproximada, reviews moderadas y navegación pensada para móvil.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-5xl">
            <SearchBar
              categories={searchMetadata.categories}
              cities={searchMetadata.cities}
              neighborhoodsByCity={searchMetadata.neighborhoodsByCity}
            />
          </div>
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <QuickLinksGroup
            icon={MapPin}
            title="Ciudades populares"
            links={searchMetadata.popularCities.map((city) => ({
              label: city.city,
              subtitle: `${city.count} perfiles`,
              href: `/zonas/${slugify(city.city)}`,
            }))}
          />
          <QuickLinksGroup
            icon={Compass}
            title="Barrios populares"
            links={searchMetadata.popularNeighborhoods.map((item) => ({
              label: item.neighborhood,
              subtitle: item.city,
              href: `/zonas/${slugify(item.city)}/${slugify(item.neighborhood)}`,
            }))}
          />
          <QuickLinksGroup
            icon={Sparkles}
            title="Categorías"
            links={searchMetadata.popularCategories.map((category) => ({
              label: category.name,
              subtitle: `${category.count} perfiles`,
              href: `/categorias/${encodeURIComponent(category.slug)}`,
            }))}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <QuickAction href="/buscar?verified=true" icon={ShieldCheck} label="Verificadas" />
          <QuickAction href="/buscar?hasReviews=true&sort=reviews" icon={Star} label="Con reviews" />
          <QuickAction href="/buscar?recentlyPublished=true&sort=recent" icon={Sparkles} label="Recientes" />
          <QuickAction href="/buscar?featured=true&sort=featured" icon={Sparkles} label="Destacadas" />
          <QuickAction href="/buscar?sort=rating" icon={Star} label="Mejor valoradas" />
        </div>
      </section>

      <HomeProfileSection
        title="Destacadas en Madrid"
        description="Perfiles destacados con foco en Madrid y mejor visibilidad editorial."
        href="/buscar?city=Madrid&featured=true&sort=featured"
        profiles={sections.featuredMadrid}
      />
      <HomeProfileSection
        title="Mejor valoradas"
        description="Perfiles con mejor reputación pública según reviews aprobadas."
        href="/buscar?sort=rating"
        profiles={sections.bestRated}
      />
      <HomeProfileSection
        title="Nuevas esta semana"
        description="Publicaciones recientes listas para descubrir."
        href="/buscar?recentlyPublished=true&sort=recent"
        profiles={sections.newThisWeek}
      />
      <HomeProfileSection
        title="Verificadas"
        description="Perfiles con mayor nivel de validación editorial."
        href="/buscar?verified=true&sort=recommended"
        profiles={sections.verified}
      />
      <HomeProfileSection
        title="Con reviews"
        description="Fichas con conversación pública y señales de confianza."
        href="/buscar?hasReviews=true&sort=reviews"
        profiles={sections.withReviews}
      />

      <NeighborhoodExplorer zones={sections.byNeighborhood} />
      <CategoryGrid categories={sections.byCategory} />
    </div>
  );
}
