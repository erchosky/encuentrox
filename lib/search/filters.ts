export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export type SearchSort =
  | "recommended"
  | "recent"
  | "rating"
  | "reviews"
  | "featured"
  | "views"
  | "contactClicks";

export type SearchFilters = {
  city?: string;
  neighborhood?: string;
  category?: string;
  minAge?: number;
  maxAge?: number;
  verified: boolean;
  hasReviews: boolean;
  featured: boolean;
  hasImages: boolean;
  recentlyPublished: boolean;
  q?: string;
  sort: SearchSort;
};

export const SEARCH_SORT_LABELS: Record<SearchSort, string> = {
  recommended: "Orden: recomendados",
  recent: "Orden: recientes",
  rating: "Orden: rating",
  reviews: "Orden: reviews",
  featured: "Orden: destacadas",
  views: "Orden: más vistas",
  contactClicks: "Orden: más contactos",
};

export function getSearchParam(params: SearchParamsRecord | undefined, ...keys: string[]) {
  for (const key of keys) {
    const value = params?.[key];
    if (Array.isArray(value)) {
      if (value[0]) {
        return value[0];
      }
      continue;
    }

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function parseBoolean(value?: string) {
  if (!value) {
    return false;
  }

  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function parseNumber(value?: string) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeSort(value?: string): SearchSort {
  switch (value) {
    case "recommended":
    case "recomendados":
      return "recommended";
    case "rating":
    case "mejor-valoradas":
    case "mejor-valorados":
      return "rating";
    case "reviews":
    case "reseñas":
      return "reviews";
    case "featured":
    case "destacadas":
      return "featured";
    case "views":
    case "visitas":
      return "views";
    case "contactClicks":
    case "contactos":
      return "contactClicks";
    case "recent":
    case "recientes":
    default:
      return "recent";
  }
}

export function normalizeSearchFilters(params?: SearchParamsRecord): SearchFilters {
  const minAge = parseNumber(getSearchParam(params, "minAge", "edadMin"));
  const maxAge = parseNumber(getSearchParam(params, "maxAge", "edadMax"));

  return {
    city: getSearchParam(params, "city", "ciudad"),
    neighborhood: getSearchParam(params, "neighborhood", "zona"),
    category: getSearchParam(params, "category", "categoria"),
    minAge,
    maxAge,
    verified: parseBoolean(getSearchParam(params, "verified", "verificados")),
    hasReviews: parseBoolean(getSearchParam(params, "hasReviews", "reviews")),
    featured: parseBoolean(getSearchParam(params, "featured")),
    hasImages: parseBoolean(getSearchParam(params, "hasImages")),
    recentlyPublished: parseBoolean(getSearchParam(params, "recentlyPublished")),
    q: getSearchParam(params, "q"),
    sort: normalizeSort(getSearchParam(params, "sort", "orden")),
  };
}
