import Link from "next/link";
import { X } from "lucide-react";
import { type SearchFilters, SEARCH_SORT_LABELS, type SearchParamsRecord } from "@/lib/search/filters";

export function ActiveFilterChips({
  filters,
  searchParams,
  categoryLabel,
}: {
  filters: SearchFilters;
  searchParams: SearchParamsRecord;
  categoryLabel?: string;
}) {
  const chips = [
    filters.q ? { key: "q", label: `Texto: ${filters.q}` } : null,
    filters.city ? { key: "city", label: filters.city } : null,
    filters.neighborhood ? { key: "neighborhood", label: filters.neighborhood } : null,
    categoryLabel ? { key: "category", label: categoryLabel } : null,
    filters.minAge ? { key: "minAge", label: `Desde ${filters.minAge}` } : null,
    filters.maxAge ? { key: "maxAge", label: `Hasta ${filters.maxAge}` } : null,
    filters.verified ? { key: "verified", label: "Verificados" } : null,
    filters.hasReviews ? { key: "hasReviews", label: "Con reviews" } : null,
    filters.featured ? { key: "featured", label: "Destacados" } : null,
    filters.hasImages ? { key: "hasImages", label: "Con imágenes" } : null,
    filters.recentlyPublished ? { key: "recentlyPublished", label: "Publicados esta semana" } : null,
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={buildWithoutParam(searchParams, chip.key)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-white/70 hover:bg-white/[0.08]"
        >
          {chip.label}
          <X className="h-3.5 w-3.5" />
        </Link>
      ))}
      <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/60">
        {SEARCH_SORT_LABELS[filters.sort]}
      </span>
    </div>
  );
}

function buildWithoutParam(searchParams: SearchParamsRecord, keyToRemove: string) {
  const nextParams = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (key === keyToRemove || value == null) {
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

  const query = nextParams.toString();
  return query ? `/buscar?${query}` : "/buscar";
}
