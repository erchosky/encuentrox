import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { ProfileCard } from "@/components/cards/profile-card";
import { ActiveFilterChips } from "@/components/search/active-filter-chips";
import { MobileFiltersDrawer } from "@/components/search/mobile-filters-drawer";
import { Filters } from "@/components/search/filters";
import { Card } from "@/components/ui/card";
import { getSearchMetadata } from "@/lib/profiles/catalog";
import { searchProfiles } from "@/lib/profiles/queries";
import { getSearchParam, normalizeSearchFilters, type SearchParamsRecord } from "@/lib/search/filters";

type SearchPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZE = 9;

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = (await searchParams) ?? {};
  const filters = normalizeSearchFilters(params);
  const location = [filters.neighborhood, filters.city].filter(Boolean).join(", ");
  const titleParts = ["Buscar perfiles"];

  if (location) titleParts.push(location);
  if (filters.q) titleParts.push(filters.q);

  return {
    title: `${titleParts.join(" · ")} | EncuentroX`,
    description: "Búsqueda real de perfiles aprobados por ciudad, barrio, categoría y filtros compartibles.",
  };
}

function buildPageHref(searchParams: SearchParamsRecord, page: number) {
  const nextParams = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (key === "page" || value == null) {
      continue;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item) {
          nextParams.append(key, item);
        }
      });
      continue;
    }

    if (value) {
      nextParams.set(key, value);
    }
  }

  if (page > 1) {
    nextParams.set("page", String(page));
  }

  const query = nextParams.toString();
  return query ? `/buscar?${query}` : "/buscar";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = (await searchParams) ?? {};
  const [{ profiles, filters }, metadata] = await Promise.all([
    searchProfiles(params),
    getSearchMetadata(),
  ]);

  const page = Math.max(Number(getSearchParam(params, "page")) || 1, 1);
  const totalResults = profiles.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProfiles = profiles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const categoryLabel =
    metadata.categories.find((category) => category.slug === filters.category)?.name ?? undefined;

  return (
    <div className="container-page py-8 md:py-10">
      <div className="mb-6 rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(225,29,72,0.12),rgba(15,23,42,0.82))] p-5 md:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/55">Búsqueda real</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black md:text-5xl">Perfiles disponibles</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/68 md:text-base">
              Keyword, zona, categoría, métricas y ordenación real sobre perfiles aprobados.
            </p>
          </div>
          <div className="rounded-full border border-white/10 bg-black/25 px-4 py-2 text-sm text-white/75">
            {totalResults} resultados
          </div>
        </div>
      </div>

      <div className="mb-4 lg:hidden">
        <MobileFiltersDrawer
          searchParams={params}
          categories={metadata.categories}
          cities={metadata.cities}
          neighborhoodsByCity={metadata.neighborhoodsByCity}
          resultsCount={totalResults}
        />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <ActiveFilterChips filters={filters} searchParams={params} categoryLabel={categoryLabel} />
        <Link href="/buscar" className="text-sm font-semibold text-primary">
          Limpiar filtros
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-5">
            <div className="mb-5">
              <p className="text-sm font-semibold text-white">Filtros</p>
              <p className="mt-1 text-xs text-white/50">{totalResults} resultados con la selección actual</p>
            </div>
            <Filters
              searchParams={params}
              categories={metadata.categories}
              cities={metadata.cities}
              neighborhoodsByCity={metadata.neighborhoodsByCity}
            />
          </Card>
        </aside>

        <section className="space-y-6">
          {totalResults === 0 ? (
            <Card className="overflow-hidden p-0">
              <div className="bg-[linear-gradient(145deg,rgba(225,29,72,0.14),transparent_60%)] p-8 text-center md:p-12">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
                  <SearchX className="h-6 w-6 text-primary" />
                </div>
                <h2 className="mt-4 text-2xl font-black">No encontramos perfiles con esos filtros</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-white/65">
                  Prueba a quitar restricciones, buscar otra zona o cambiar el orden para explorar perfiles aprobados.
                </p>
                <div className="mt-6">
                  <Link
                    href="/buscar"
                    className="inline-flex rounded-full border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-semibold hover:bg-white/[0.08]"
                  >
                    Limpiar filtros
                  </Link>
                </div>
              </div>
            </Card>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedProfiles.map((profile) => (
                  <ProfileCard key={profile.id} profile={profile} />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="flex flex-col gap-3 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-white/60">
                    Página {currentPage} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      href={buildPageHref(params, currentPage - 1)}
                      aria-disabled={currentPage === 1}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                        currentPage === 1
                          ? "pointer-events-none border border-white/10 text-white/30"
                          : "border border-white/10 bg-white/[0.05] hover:bg-white/[0.08]"
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </Link>
                    <Link
                      href={buildPageHref(params, currentPage + 1)}
                      aria-disabled={currentPage === totalPages}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                        currentPage === totalPages
                          ? "pointer-events-none border border-white/10 text-white/30"
                          : "border border-white/10 bg-white/[0.05] hover:bg-white/[0.08]"
                      }`}
                    >
                      Siguiente
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
