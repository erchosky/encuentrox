"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

type SearchParams = Record<string, string | string[] | undefined>;

type FiltersProps = {
  searchParams?: SearchParams;
  categories: Array<{
    slug: string;
    name: string;
  }>;
  cities: string[];
  neighborhoodsByCity: Record<string, string[]>;
};

function get(searchParams: SearchParams | undefined, key: string) {
  const value = searchParams?.[key];
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function Filters({
  searchParams,
  categories,
  cities,
  neighborhoodsByCity,
}: FiltersProps) {
  const initialCity = get(searchParams, "city") || get(searchParams, "ciudad");
  const [city, setCity] = useState(initialCity);
  const neighborhoods = city ? neighborhoodsByCity[city] ?? [] : [];

  return (
    <form action="/buscar" className="space-y-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <span className="text-sm font-bold">Refinar búsqueda</span>
      </div>

      <div className="space-y-2">
        <label htmlFor="filter-q" className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
          Buscar
        </label>
        <div className="flex h-11 items-center gap-3 rounded-2xl border border-border bg-white/[0.04] px-4">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            id="filter-q"
            name="q"
            defaultValue={get(searchParams, "q")}
            placeholder="Nombre, ciudad, categoría o tag"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="filter-city" className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
            Ciudad
          </label>
          <select
            id="filter-city"
            name="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary"
          >
            <option value="">Todas las ciudades</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="filter-neighborhood"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
          >
            Barrio o zona
          </label>
          <select
            id="filter-neighborhood"
            name="neighborhood"
            defaultValue={get(searchParams, "neighborhood") || get(searchParams, "zona")}
            disabled={!city}
            className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">{city ? "Cualquier zona" : "Selecciona una ciudad"}</option>
            {neighborhoods.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="filter-category"
          className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
        >
          Categoría
        </label>
        <select
          id="filter-category"
          name="category"
          defaultValue={get(searchParams, "category") || get(searchParams, "categoria")}
          className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary"
        >
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <details className="rounded-3xl border border-border bg-white/[0.02] p-4" open>
        <summary className="cursor-pointer list-none text-sm font-semibold text-white">Más filtros</summary>
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="filter-min-age"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
              >
                Edad mínima
              </label>
              <input
                id="filter-min-age"
                name="minAge"
                type="number"
                min="18"
                defaultValue={get(searchParams, "minAge") || get(searchParams, "edadMin")}
                className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="filter-max-age"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
              >
                Edad máxima
              </label>
              <input
                id="filter-max-age"
                name="maxAge"
                type="number"
                min="18"
                defaultValue={get(searchParams, "maxAge") || get(searchParams, "edadMax")}
                className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                name="verified"
                value="true"
                defaultChecked={(get(searchParams, "verified") || get(searchParams, "verificados")) === "true"}
                className="accent-primary"
              />
              Solo verificadas
            </label>

            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                name="hasReviews"
                value="true"
                defaultChecked={(get(searchParams, "hasReviews") || get(searchParams, "reviews")) === "true"}
                className="accent-primary"
              />
              Solo con reseñas aprobadas
            </label>

            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                name="featured"
                value="true"
                defaultChecked={get(searchParams, "featured") === "true"}
                className="accent-primary"
              />
              Solo destacadas
            </label>

            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                name="hasImages"
                value="true"
                defaultChecked={get(searchParams, "hasImages") === "true"}
                className="accent-primary"
              />
              Solo con galería
            </label>

            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                name="recentlyPublished"
                value="true"
                defaultChecked={get(searchParams, "recentlyPublished") === "true"}
                className="accent-primary"
              />
              Recientes
            </label>
          </div>
        </div>
      </details>

      <div className="space-y-2">
        <label
          htmlFor="filter-sort"
          className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
        >
          Orden
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={get(searchParams, "sort") || get(searchParams, "orden") || "recent"}
          className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm outline-none transition focus:border-primary"
        >
          <option value="recommended">Recomendados</option>
          <option value="recent">Más recientes</option>
          <option value="rating">Mejor valorados</option>
          <option value="reviews">Más reviews</option>
          <option value="featured">Priorizar destacados</option>
          <option value="views">Más vistos</option>
          <option value="contactClicks">Más contactos</option>
        </select>
      </div>

      <div className="space-y-2 pt-1">
        <Button type="submit" className="w-full">
          Aplicar filtros
        </Button>
        <Button asChild type="button" variant="ghost" className="w-full text-sm text-muted hover:text-white">
          <Link href="/buscar">Limpiar filtros</Link>
        </Button>
      </div>
    </form>
  );
}
