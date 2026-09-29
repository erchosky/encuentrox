"use client";

import { useState } from "react";
import { ArrowRight, MapPin, Search } from "lucide-react";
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
    <form action="/buscar" className="rounded-[2rem] border border-white/10 bg-black/35 p-4 shadow-premium backdrop-blur-md">
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
        <div className="flex h-14 items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/[0.04] px-4 md:col-span-3">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            name="q"
            placeholder="Palabra clave, nombre visible, tag o categoría"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex h-14 items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/[0.04] px-4">
          <MapPin className="h-4 w-4 shrink-0 text-primary" />
          <select
            name="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="">Ciudad</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex h-14 items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/[0.04] px-4">
          <MapPin className="h-4 w-4 shrink-0 text-muted" />
          <select
            name="neighborhood"
            disabled={!city}
            className="w-full bg-transparent text-sm outline-none disabled:cursor-not-allowed"
          >
            <option value="">{city ? "Barrio o zona" : "Barrio o zona"}</option>
            {neighborhoods.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex h-14 items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/[0.04] px-4">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <select name="category" className="w-full bg-transparent text-sm outline-none">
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

      <details className="mt-3 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-4">
        <summary className="cursor-pointer list-none text-sm font-semibold text-white">
          Más filtros
        </summary>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_1.4fr]">
          <input
            name="minAge"
            type="number"
            min="18"
            placeholder="Edad mínima"
            className="h-12 rounded-[1.15rem] border border-white/10 bg-white/[0.04] px-4 text-sm outline-none"
          />
          <input
            name="maxAge"
            type="number"
            min="18"
            placeholder="Edad máxima"
            className="h-12 rounded-[1.15rem] border border-white/10 bg-white/[0.04] px-4 text-sm outline-none"
          />
          <div className="flex flex-wrap items-center gap-4 rounded-[1.15rem] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="verified" value="true" className="accent-primary" />
              Verificadas
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="hasReviews" value="true" className="accent-primary" />
              Con reviews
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

      <div className="mt-3 flex items-center justify-between gap-3 px-1 text-xs text-white/55">
        <p>Filtra por zona y categoría. Los resultados mantienen URL compartible.</p>
        <span className="hidden items-center gap-1 md:inline-flex">
          Desliza a resultados
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </form>
  );
}
