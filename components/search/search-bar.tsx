"use client";

import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type SearchBarProps = {
  categories: Array<{
    slug: string;
    name: string;
  }>;
  cities: string[];
  neighborhoodsByCity: Record<string, string[]>;
};

export function SearchBar({
  categories,
  cities,
  neighborhoodsByCity,
}: SearchBarProps) {
  const [city, setCity] = useState("");
  const neighborhoods = city ? neighborhoodsByCity[city] ?? [] : [];

  return (
    <form action="/buscar" className="rounded-2xl border border-white/10 bg-card p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr_auto]">
        <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4">
          <Search className="h-4 w-4 shrink-0 text-secondary" />
          <input
            name="q"
            aria-label="Palabra clave"
            placeholder="Nombre o palabra clave"
            className="w-full bg-transparent text-sm"
          />
        </div>

        <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4">
          <MapPin className="h-4 w-4 shrink-0 text-secondary" />
          <select
            name="city"
            aria-label="Ciudad"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="w-full bg-transparent text-sm"
          >
            <option value="">Ciudad</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4">
          <MapPin className="h-4 w-4 shrink-0 text-muted" />
          <select
            name="neighborhood"
            aria-label="Barrio o zona"
            disabled={!city}
            className="w-full bg-transparent text-sm disabled:cursor-not-allowed"
          >
            <option value="">Barrio o zona</option>
            {neighborhoods.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4">
          <Search className="h-4 w-4 shrink-0 text-secondary" />
          <select name="category" aria-label="Categoría" className="w-full bg-transparent text-sm">
            <option value="">Categoría</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="lg" className="h-14 w-full px-7 md:w-auto">
          <Search className="mr-2 h-5 w-5" />
          Buscar
        </Button>
      </div>

      <details className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <summary className="cursor-pointer list-none text-sm font-semibold text-white">
          Más filtros
        </summary>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_1.4fr]">
          <input
            name="minAge"
            type="number"
            min="18"
            placeholder="Edad mínima"
            aria-label="Edad mínima"
            className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm"
          />
          <input
            name="maxAge"
            type="number"
            min="18"
            placeholder="Edad máxima"
            aria-label="Edad máxima"
            className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm"
          />
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="verified" value="true" className="accent-primary" />
              Verificadas
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="hasReviews" value="true" className="accent-primary" />
              Con reseñas
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="hasImages" value="true" className="accent-primary" />
              Con galería
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="featured" value="true" className="accent-primary" />
              Destacadas
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="recentlyPublished" value="true" className="accent-primary" />
              Recientes
            </label>
          </div>
        </div>
      </details>
    </form>
  );
}
