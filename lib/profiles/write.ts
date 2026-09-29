import prisma from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { ImageModerationStatus, ProfileStatus } from "@/lib/generated/prisma/enums";
import {
  DEFAULT_PROFILE_IMAGE_URLS,
  PROFILE_CATEGORY_OPTIONS,
  isEditableProfileStatus,
} from "@/lib/profiles/constants";
import { findDisallowedImage } from "@/lib/profiles/images";
import { sanitizeContactValue, sanitizeMultilineText, sanitizeSingleLineText } from "@/lib/security/sanitize";
import { removeProfileImages } from "@/lib/storage/profile-images";
import { slugify } from "@/lib/utils";
import type { PublishProfileInput } from "@/lib/validations";

const COUNTRY = "España";

const categorySlugByName = new Map<string, string>(
  PROFILE_CATEGORY_OPTIONS.map((category) => [category.name, category.slug]),
);

type WriteError = { error: string; status: 400 | 403 | 404 };

async function buildUniqueSlug(baseParts: string[], excludeId?: string) {
  const base = slugify(baseParts.filter(Boolean).join("-")) || "perfil";
  const taken = await prisma.profile.findMany({
    where: { slug: { startsWith: base }, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { slug: true },
  });
  const takenSlugs = new Set(taken.map((profile) => profile.slug));

  let candidate = base;
  for (let suffix = 2; takenSlugs.has(candidate); suffix += 1) {
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

async function resolveCategoryId(categoryName: PublishProfileInput["category"]) {
  const slug = categorySlugByName.get(categoryName);
  const category = slug
    ? await prisma.category.findUnique({ where: { slug }, select: { id: true } })
    : null;

  if (!category) {
    throw new Error(`Categoría no disponible en la base de datos: ${categoryName}`);
  }
  return category.id;
}

async function resolveLocationId(city: string, zone: string) {
  const location = await prisma.location.upsert({
    where: { country_city_zone: { country: COUNTRY, city, zone } },
    update: {},
    create: { country: COUNTRY, city, zone },
    select: { id: true },
  });
  return location.id;
}

async function buildProfileData(input: PublishProfileInput, profileId?: string) {
  const displayName = sanitizeSingleLineText(input.displayName);
  const city = sanitizeSingleLineText(input.city);
  const zone = sanitizeSingleLineText(input.zone);

  const [categoryId, locationId, slug] = await Promise.all([
    resolveCategoryId(input.category),
    resolveLocationId(city, zone),
    buildUniqueSlug([displayName, city, zone], profileId),
  ]);

  return {
    slug,
    displayName,
    age: input.age,
    title: sanitizeSingleLineText(input.title),
    description: sanitizeMultilineText(input.description),
    categoryId,
    locationId,
    contactWhatsapp: sanitizeContactValue(input.whatsapp),
    contactPhone: sanitizeContactValue(input.phone),
    contactEmail: input.contactEmail || null,
    lastActiveAt: new Date(),
    tags: [city, zone, input.category].map((tag) => tag.toLowerCase()),
    // Cualquier creación o edición vuelve a moderación.
    status: ProfileStatus.PENDING,
    publishedAt: null,
    rejectedReason: null,
    moderationNotes: null,
  } satisfies Prisma.ProfileUncheckedUpdateInput;
}

function buildImageCreateData(input: PublishProfileInput) {
  const images =
    input.images && input.images.length > 0
      ? input.images
      : DEFAULT_PROFILE_IMAGE_URLS.map((url, index) => ({ url, order: index, isPrimary: index === 0, storagePath: undefined }));
  const displayName = sanitizeSingleLineText(input.displayName);

  return images.map((image, index) => ({
    storagePath: image.storagePath ?? null,
    url: image.url,
    alt: `${displayName} imagen ${index + 1}`,
    order: index,
    isPrimary: image.isPrimary,
    moderationStatus: ImageModerationStatus.PENDING,
  }));
}

function rejectForeignImages(input: PublishProfileInput, ownerId: string, existingUrls: string[] = []): WriteError | null {
  const disallowed = findDisallowedImage(input.images ?? [], ownerId, existingUrls);
  return disallowed ? { error: "Alguna imagen no pertenece a tu cuenta. Vuelve a subirla.", status: 400 } : null;
}

export async function createProfileForOwner(ownerId: string, input: PublishProfileInput) {
  const rejection = rejectForeignImages(input, ownerId);
  if (rejection) {
    return rejection;
  }

  const profile = await prisma.profile.create({
    data: {
      ...(await buildProfileData(input)),
      ownerId,
      isFeatured: false,
      isVerified: false,
      images: { create: buildImageCreateData(input) },
    },
    select: { id: true, slug: true, status: true },
  });
  return { profile, status: 201 as const };
}

export async function updateOwnedProfile(profileId: string, ownerId: string, input: PublishProfileInput) {
  const existing = await prisma.profile.findFirst({
    where: { id: profileId, ownerId },
    select: { status: true, images: { select: { url: true, storagePath: true } } },
  });

  if (!existing) {
    return { error: "No puedes editar este perfil", status: 404 } satisfies WriteError;
  }
  if (!isEditableProfileStatus(existing.status)) {
    return { error: "Este perfil no se puede editar en su estado actual", status: 403 } satisfies WriteError;
  }

  const rejection = rejectForeignImages(input, ownerId, existing.images.map((image) => image.url));
  if (rejection) {
    return rejection;
  }

  const profile = await prisma.profile.update({
    where: { id: profileId },
    data: {
      ...(await buildProfileData(input, profileId)),
      images: { deleteMany: {}, create: buildImageCreateData(input) },
    },
    select: { id: true, slug: true, status: true },
  });

  // Las fotos quitadas se borran de Storage solo cuando el cambio ya está guardado:
  // si la edición se abandona, el perfil publicado no se queda con imágenes rotas.
  const keptPaths = new Set((input.images ?? []).map((image) => image.storagePath));
  const removedPaths = existing.images
    .map((image) => image.storagePath)
    .filter((path): path is string => Boolean(path) && !keptPaths.has(path!));
  await removeProfileImages(removedPaths).catch((error) => console.error("No se pudieron borrar imágenes", error));

  return { profile, status: 200 as const };
}

export async function getEditableProfileForOwner(profileId: string, ownerId: string) {
  const profile = await prisma.profile.findFirst({
    where: { id: profileId, ownerId },
    select: {
      id: true,
      slug: true,
      displayName: true,
      age: true,
      title: true,
      description: true,
      contactWhatsapp: true,
      contactPhone: true,
      contactEmail: true,
      status: true,
      location: { select: { city: true, zone: true } },
      category: { select: { name: true } },
      moderationLogs: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { action: true, reason: true, createdAt: true },
      },
      images: {
        orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
        select: { id: true, url: true, order: true, isPrimary: true, storagePath: true, moderationStatus: true },
      },
    },
  });

  return profile && isEditableProfileStatus(profile.status) ? profile : null;
}
