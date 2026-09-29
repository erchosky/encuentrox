import { createClient } from "@supabase/supabase-js";
import { PROFILE_IMAGE_LIMITS } from "@/lib/profiles/constants";

type AllowedMimeType = (typeof PROFILE_IMAGE_LIMITS.allowedMimeTypes)[number];

const EXTENSION_BY_MIME: Record<AllowedMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_STORAGE_BUCKET || "profile-images";

/** Error causado por el archivo del usuario (se responde 400, no 500). */
export class ImageValidationError extends Error {}

export function isStorageConfigured() {
  return Boolean(supabaseUrl && serviceRoleKey && bucket);
}

function getStorageClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Supabase Storage no está configurado");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Las fotos de cada usuario viven bajo `<userId>/`. */
export function isOwnedStoragePath(storagePath: string, ownerId: string) {
  return storagePath.startsWith(`${ownerId}/`) && !storagePath.includes("..") && !storagePath.includes("\\");
}

/** URL pública que Supabase asigna a una ruta del bucket. */
export function publicUrlFor(storagePath: string) {
  if (!supabaseUrl) {
    return null;
  }
  const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${encodedPath}`;
}

/**
 * Comprueba los primeros bytes: el tipo MIME lo declara el navegador y se puede falsear.
 */
export function detectImageMimeType(bytes: Uint8Array): AllowedMimeType | null {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);

  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

export function validateImageFile(file: File) {
  if (!PROFILE_IMAGE_LIMITS.allowedMimeTypes.includes(file.type as AllowedMimeType)) {
    return "Formato no permitido. Usa JPG, PNG o WEBP.";
  }

  if (file.size > PROFILE_IMAGE_LIMITS.maxFileSizeBytes) {
    return "La imagen supera el tamaño máximo permitido.";
  }

  return null;
}

export async function uploadProfileImage({ file, ownerId }: { file: File; ownerId: string }) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new ImageValidationError(validationError);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectImageMimeType(bytes);
  if (!mimeType) {
    throw new ImageValidationError("El archivo no es una imagen JPG, PNG o WEBP válida.");
  }

  // Nombre y extensión los decide el servidor: nunca el nombre que envía el cliente.
  const storagePath = `${ownerId}/${Date.now()}-${crypto.randomUUID()}.${EXTENSION_BY_MIME[mimeType]}`;
  const storage = getStorageClient();
  const { error } = await storage.storage.from(bucket).upload(storagePath, bytes, {
    cacheControl: "3600",
    contentType: mimeType,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = storage.storage.from(bucket).getPublicUrl(storagePath);
  return { url: data.publicUrl, storagePath };
}

export async function removeProfileImages(storagePaths: string[]) {
  if (!isStorageConfigured() || storagePaths.length === 0) {
    return;
  }

  const { error } = await getStorageClient().storage.from(bucket).remove(storagePaths);
  if (error) {
    throw new Error(error.message);
  }
}
