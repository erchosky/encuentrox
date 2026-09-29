"use client";

import { type Control, useWatch } from "react-hook-form";
import type { PublishProfileFormValues } from "@/lib/validations";

type ProfilePreviewProps = {
  control: Control<PublishProfileFormValues>;
  imageCount: number;
};

export function ProfilePreview({ control, imageCount }: ProfilePreviewProps) {
  const values = useWatch({ control });
  const contact = [values.whatsapp, values.phone, values.contactEmail].filter(Boolean).join(" · ");

  return (
    <div className="rounded-3xl border border-border bg-white/[0.04] p-5">
      <p className="text-sm text-muted">Vista previa</p>
      <h3 className="mt-2 text-2xl font-bold">
        {values.displayName || "Nombre"}, {String(values.age ?? "") || "edad"}
      </h3>
      <p className="mt-1 text-muted">
        {values.zone || "Zona"}, {values.city || "Ciudad"} · {values.category}
      </p>
      <p className="mt-4">{values.title || "Título del anuncio"}</p>
      <p className="mt-2 whitespace-pre-line text-sm text-muted">{values.description || "Descripción del perfil..."}</p>
      <p className="mt-3 text-sm text-muted">Contacto: {contact || "Sin contacto"}</p>
      <p className="mt-3 text-sm text-muted">
        Imágenes listas: {imageCount} {imageCount === 1 ? "imagen" : "imágenes"}
      </p>
      <p className="mt-4 rounded-2xl bg-gold/10 p-3 text-sm text-gold">Estado inicial: pendiente de moderación.</p>
    </div>
  );
}
