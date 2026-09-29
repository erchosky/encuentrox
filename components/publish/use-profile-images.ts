"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROFILE_IMAGE_LIMITS } from "@/lib/profiles/constants";
import type { PublishProfileFormValues } from "@/lib/validations";

type SubmittedImage = NonNullable<PublishProfileFormValues["images"]>[number];

export type ImageItem = {
  id: string;
  url: string;
  storagePath?: string;
  isPrimary: boolean;
  /** `uploaded`: está en Storage. `local-only`: solo preview en el navegador (Storage no disponible). */
  uploadState: "uploaded" | "local-only";
  /** Subida en esta sesión del formulario: si se descarta, se puede borrar ya de Storage. */
  isNew: boolean;
};

type UploadResponse = { error?: string; images?: { url: string; storagePath: string }[] };

const UPLOAD_ENDPOINT = "/api/uploads/profile-images";
const ALLOWED_TYPES: readonly string[] = PROFILE_IMAGE_LIMITS.allowedMimeTypes;

function isAcceptedFile(file: File) {
  return ALLOWED_TYPES.includes(file.type) && file.size <= PROFILE_IMAGE_LIMITS.maxFileSizeBytes;
}

function revokePreview(image: ImageItem) {
  if (image.url.startsWith("blob:")) {
    URL.revokeObjectURL(image.url);
  }
}

/** Garantiza que siempre haya exactamente una imagen principal si hay alguna. */
function ensurePrimary(images: ImageItem[]) {
  if (images.length === 0 || images.some((image) => image.isPrimary)) {
    return images;
  }
  return images.map((image, index) => ({ ...image, isPrimary: index === 0 }));
}

function fromInitial(images: readonly SubmittedImage[]): ImageItem[] {
  return [...images]
    .sort((a, b) => a.order - b.order)
    .map((image, index) => ({
      id: `${image.storagePath ?? image.url}-${index}`,
      url: image.url,
      storagePath: image.storagePath,
      isPrimary: image.isPrimary,
      uploadState: "uploaded",
      isNew: false,
    }));
}

/**
 * Estado de las fotos del asistente: subida, orden, principal y borrado.
 *
 * Las fotos que ya pertenecían al perfil no se borran de Storage al quitarlas
 * del formulario: el servidor las elimina al guardar. Así, si el usuario
 * abandona la edición, el perfil publicado no se queda sin fotos.
 */
export function useProfileImages(initialImages: readonly SubmittedImage[] = []) {
  const [images, setImages] = useState<ImageItem[]>(() => fromInitial(initialImages));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Libera las previews locales al desmontar el formulario.
  const imagesRef = useRef(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);
  useEffect(() => () => imagesRef.current.forEach(revokePreview), []);

  /** Lo que se envía al servidor: solo las fotos que están en Storage. */
  const persistedImages = useMemo<SubmittedImage[]>(
    () =>
      ensurePrimary(images.filter((image) => image.uploadState === "uploaded")).map((image, order) => ({
        url: image.url,
        storagePath: image.storagePath,
        isPrimary: image.isPrimary,
        order,
      })),
    [images],
  );

  function markAsPrimary(id: string) {
    setImages((current) => current.map((image) => ({ ...image, isPrimary: image.id === id })));
  }

  function move(id: string, direction: -1 | 1) {
    setImages((current) => {
      const from = current.findIndex((image) => image.id === id);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= current.length) {
        return current;
      }
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function remove(item: ImageItem) {
    if (item.isNew && item.storagePath) {
      void fetch(UPLOAD_ENDPOINT, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storagePath: item.storagePath }),
      }).catch(() => undefined);
    }
    revokePreview(item);
    setImages((current) => ensurePrimary(current.filter((image) => image.id !== item.id)));
  }

  async function addFiles(files: File[]) {
    setError(null);
    setNotice(null);
    if (files.length === 0) {
      return;
    }
    if (images.length + files.length > PROFILE_IMAGE_LIMITS.maxCount) {
      setError(`Máximo ${PROFILE_IMAGE_LIMITS.maxCount} imágenes por perfil.`);
      return;
    }
    if (!files.every(isAcceptedFile)) {
      setError("Alguna imagen no es JPG, PNG o WEBP o supera los 5 MB.");
      return;
    }

    const previews: ImageItem[] = files.map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      isPrimary: false,
      uploadState: "local-only",
      isNew: true,
    }));
    setImages((current) => ensurePrimary([...current, ...previews]));
    setIsUploading(true);

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      const response = await fetch(UPLOAD_ENDPOINT, { method: "POST", body: formData });
      const result = (await response.json().catch(() => null)) as UploadResponse | null;
      const uploaded = result?.images;

      if (!response.ok || !uploaded) {
        setNotice(
          result?.error ??
            "No se pudieron subir las imágenes. Se muestran como vista previa y el perfil usará imágenes de ejemplo.",
        );
        return;
      }

      const uploadedById = new Map(previews.map((preview, index) => [preview.id, uploaded[index]]));
      setImages((current) =>
        current.map((image) => {
          const match = uploadedById.get(image.id);
          if (!match) {
            return image;
          }
          revokePreview(image);
          return { ...image, url: match.url, storagePath: match.storagePath, uploadState: "uploaded" };
        }),
      );
    } catch {
      setNotice("No hay conexión con el servidor. Las imágenes se quedan como vista previa local.");
    } finally {
      setIsUploading(false);
    }
  }

  return { images, persistedImages, error, notice, isUploading, addFiles, markAsPrimary, move, remove };
}
