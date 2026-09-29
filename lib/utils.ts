import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRating(value: number) {
  return value.toFixed(1).replace(".", ",");
}

export function formatRelativeDate(value?: string | null) {
  if (!value) {
    return null;
  }

  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  const diffInDays = Math.floor((Date.now() - timestamp) / (24 * 60 * 60 * 1000));

  if (diffInDays <= 0) {
    return "Activa hoy";
  }

  if (diffInDays === 1) {
    return "Activa ayer";
  }

  if (diffInDays < 7) {
    return `Activa hace ${diffInDays} días`;
  }

  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  }).format(new Date(timestamp));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/** Devuelve el valor original cuyo slug coincide con un segmento de URL. */
export function findBySlug(values: readonly string[], slug: string) {
  let decoded: string;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    return undefined;
  }
  return values.find((value) => slugify(value) === decoded);
}

/** Cuenta elementos por clave y devuelve los grupos ordenados de mayor a menor. */
export function countBy<T, G extends object>(
  items: readonly T[],
  keyOf: (item: T) => string,
  create: (item: T) => G,
): (G & { count: number })[] {
  const groups = new Map<string, G & { count: number }>();
  for (const item of items) {
    const key = keyOf(item);
    const existing = groups.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      groups.set(key, { ...create(item), count: 1 });
    }
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}
