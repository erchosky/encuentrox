import { DEFAULT_PROFILE_IMAGE_URLS } from "@/lib/profiles/constants";
import { isOwnedStoragePath, publicUrlFor } from "@/lib/storage/profile-images";
import type { PublishProfileInput } from "@/lib/validations";

type SubmittedImage = NonNullable<PublishProfileInput["images"]>[number];

/**
 * Solo se aceptan imágenes que el propio anunciante ha subido a su carpeta de Storage,
 * las que el perfil ya tenía o los placeholders del sistema. Así nadie puede enlazar
 * URLs externas (next/image fallaría con dominios no permitidos) ni fotos de otros usuarios.
 */
export function findDisallowedImage(
  images: readonly SubmittedImage[],
  ownerId: string,
  existingUrls: readonly string[] = [],
) {
  const allowedUrls = new Set<string>([...DEFAULT_PROFILE_IMAGE_URLS, ...existingUrls]);

  return images.find((image) => {
    if (image.storagePath) {
      return !isOwnedStoragePath(image.storagePath, ownerId) || publicUrlFor(image.storagePath) !== image.url;
    }
    return !allowedUrls.has(image.url);
  });
}
