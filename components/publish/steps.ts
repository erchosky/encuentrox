import type { PublishProfileFormValues } from "@/lib/validations";

type FieldName = keyof PublishProfileFormValues;

/** Pasos del asistente y los campos que valida cada uno antes de avanzar. */
export const PUBLISH_STEPS = [
  { label: "Datos básicos", fields: ["displayName", "age", "title"] },
  { label: "Ubicación", fields: ["city", "zone"] },
  { label: "Categoría", fields: ["category"] },
  { label: "Descripción", fields: ["description"] },
  { label: "Fotos", fields: ["images"] },
  { label: "Contacto", fields: ["whatsapp", "phone", "contactEmail", "acceptAdultPolicy"] },
  { label: "Vista previa", fields: [] },
] as const satisfies readonly { label: string; fields: readonly FieldName[] }[];

export const LAST_STEP = PUBLISH_STEPS.length - 1;

/** Primer paso que contiene alguno de los campos con error. */
export function firstStepWithError(errorFields: readonly string[]) {
  const index = PUBLISH_STEPS.findIndex((step) =>
    step.fields.some((field) => errorFields.includes(field)),
  );
  return index === -1 ? null : index;
}
