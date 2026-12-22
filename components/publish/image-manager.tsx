"use client";

import Image from "next/image";
import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { PROFILE_IMAGE_LIMITS } from "@/lib/profiles/constants";
import type { useProfileImages } from "./use-profile-images";

type ImageManagerProps = {
  state: ReturnType<typeof useProfileImages>;
  validationError?: string;
};

const maxSizeMb = PROFILE_IMAGE_LIMITS.maxFileSizeBytes / (1024 * 1024);

export function ImageManager({ state, validationError }: ImageManagerProps) {
  const { images, error, notice, isUploading, addFiles, markAsPrimary, move, remove } = state;

  function handleSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    void addFiles(files);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-dashed border-border bg-white/[0.03] p-6">
        <p className="font-semibold">Subida de fotos</p>
        <p className="mt-2 text-sm text-muted">
          JPG, PNG o WEBP. Máximo {PROFILE_IMAGE_LIMITS.maxCount} imágenes y {maxSizeMb} MB por archivo.
        </p>
        <label className="mt-4 inline-flex cursor-pointer items-center rounded-2xl border border-border bg-white/[0.04] px-4 py-3 text-sm font-medium focus-within:border-primary">
          Seleccionar imágenes
          <input
            type="file"
            accept={PROFILE_IMAGE_LIMITS.allowedMimeTypes.join(",")}
            multiple
            disabled={isUploading}
            className="sr-only"
            onChange={handleSelection}
          />
        </label>
        <div aria-live="polite">
          {error ? <p className="mt-3 text-sm text-secondary">{error}</p> : null}
          {notice ? <p className="mt-3 text-sm text-amber-200">{notice}</p> : null}
          {validationError ? <p className="mt-3 text-sm text-secondary">{validationError}</p> : null}
          {isUploading ? <p className="mt-3 text-sm text-muted">Subiendo imágenes...</p> : null}
        </div>
      </div>

      {images.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white/[0.03] p-5 text-sm text-muted">
          Si no subes imágenes, el perfil se guardará con imágenes de ejemplo.
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {images.map((image, index) => (
            <li key={image.id} className="rounded-3xl border border-border bg-white/[0.03] p-4">
              <div className="relative mb-3 aspect-4/5 overflow-hidden rounded-2xl border border-border">
                {image.url.startsWith("blob:") ? (
                  // Las previews locales (blob:) no pasan por el optimizador de next/image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image.url} alt={`Vista previa ${index + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <Image src={image.url} alt={`Imagen ${index + 1}`} fill sizes="320px" className="object-cover" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={image.isPrimary ? "default" : "outline"}
                  aria-pressed={image.isPrimary}
                  onClick={() => markAsPrimary(image.id)}
                >
                  {image.isPrimary ? "Principal" : "Marcar principal"}
                </Button>
                <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => move(image.id, -1)}>
                  Subir
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={index === images.length - 1}
                  onClick={() => move(image.id, 1)}
                >
                  Bajar
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => remove(image)}>
                  Quitar
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted">
                {image.uploadState === "uploaded"
                  ? "Imagen guardada en Storage."
                  : "Solo vista previa: no se publicará hasta que la subida funcione."}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
