import { ProfileStatus } from "@/lib/generated/prisma/enums";

export const PROFILE_CATEGORY_OPTIONS = [
  { name: "Creadores/as +18", slug: "creadores-adultos" },
  { name: "Masajes y bienestar", slug: "masajes-bienestar" },
  { name: "Eventos +18", slug: "eventos-adultos" },
  { name: "Clubs y locales", slug: "clubs-locales" },
  { name: "Perfiles verificados", slug: "perfiles-verificados" },
] as const;

export const PROFILE_CATEGORY_NAMES = PROFILE_CATEGORY_OPTIONS.map((category) => category.name) as [
  (typeof PROFILE_CATEGORY_OPTIONS)[number]["name"],
  ...(typeof PROFILE_CATEGORY_OPTIONS)[number]["name"][],
];

export const DEFAULT_PROFILE_IMAGE_URLS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1200&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=80",
];

export const PROFILE_IMAGE_LIMITS = {
  maxCount: 6,
  maxFileSizeBytes: 5 * 1024 * 1024,
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
};

export const EDITABLE_PROFILE_STATUSES = [
  ProfileStatus.DRAFT,
  ProfileStatus.PENDING,
  ProfileStatus.REJECTED,
] as const;

/** Un perfil aprobado o suspendido no se puede editar sin pasar por moderación. */
export function isEditableProfileStatus(status: ProfileStatus) {
  return (EDITABLE_PROFILE_STATUSES as readonly ProfileStatus[]).includes(status);
}

/** Imagen que se muestra si un perfil aún no tiene fotos aprobadas. */
export const FALLBACK_PROFILE_IMAGE_URL = "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1200&q=80";

export const NEW_PROFILE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
