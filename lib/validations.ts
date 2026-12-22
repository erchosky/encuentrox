import { z } from "zod";
import { PROFILE_CATEGORY_NAMES, PROFILE_IMAGE_LIMITS } from "@/lib/profiles/constants";
import { sanitizeMultilineText, sanitizeSingleLineText } from "@/lib/security/sanitize";

// Mensajes por defecto de Zod en español (los propios de cada campo tienen prioridad).
z.config(z.locales.es());

/**
 * Esquemas compartidos por formularios (cliente) y API/Server Actions (servidor).
 * El servidor vuelve a validar siempre: la validación del cliente es solo para la UX.
 */

const entityIdSchema = z.cuid({ error: "Identificador inválido" });

const singleLineText = z.string().transform((value) => sanitizeSingleLineText(value));
const multilineText = z.string().transform((value) => sanitizeMultilineText(value));
const contactText = singleLineText.pipe(z.string().max(40, "Máximo 40 caracteres"));
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Introduce un email válido" }));

// ─── Perfiles ────────────────────────────────────────────────────────────────

export const profileImageSchema = z.object({
  // Fotos subidas (https) o las ilustraciones de ejemplo que vienen con la app.
  url: z.union([z.url({ protocol: /^https$/ }), z.string().regex(/^\/ejemplos\/[1-6]\.webp$/)], {
    error: "URL de imagen inválida",
  }),
  order: z.number().int().min(0),
  isPrimary: z.boolean(),
  storagePath: singleLineText.pipe(z.string().max(500)).optional(),
});

export const publishProfileSchema = z
  .object({
    displayName: singleLineText.pipe(z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(80)),
    age: z.coerce
      .number({ error: "Indica una edad" })
      .int("La edad debe ser un número entero")
      .min(18, "Debes ser mayor de edad")
      .max(80),
    title: singleLineText.pipe(z.string().min(8, "El título es demasiado corto").max(120)),
    city: singleLineText.pipe(z.string().min(2, "Ciudad requerida").max(80)),
    zone: singleLineText.pipe(z.string().min(2, "Barrio o zona requerida").max(80)),
    category: z.enum(PROFILE_CATEGORY_NAMES, { error: "Selecciona una categoría" }),
    description: multilineText.pipe(
      z.string().min(40, "La descripción debe tener al menos 40 caracteres").max(2000),
    ),
    whatsapp: contactText.optional(),
    phone: contactText.optional(),
    contactEmail: z.union([z.literal(""), emailSchema]).optional().transform((value) => value ?? ""),
    acceptAdultPolicy: z.literal(true, { error: "Debes aceptar la política +18" }),
    images: z
      .array(profileImageSchema)
      .max(PROFILE_IMAGE_LIMITS.maxCount, "Has superado el número máximo de imágenes")
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.whatsapp && !value.phone && !value.contactEmail) {
      ctx.addIssue({ code: "custom", message: "Debes indicar al menos una vía de contacto", path: ["whatsapp"] });
    }

    if (value.images && value.images.length > 0) {
      const primaryCount = value.images.filter((image) => image.isPrimary).length;
      if (primaryCount !== 1) {
        ctx.addIssue({ code: "custom", message: "Debes elegir una imagen principal", path: ["images"] });
      }
    }
  });

export type PublishProfileInput = z.output<typeof publishProfileSchema>;
export type PublishProfileFormValues = z.input<typeof publishProfileSchema>;

// ─── Reviews y reportes ─────────────────────────────────────────────────────

export const reviewSchema = z.object({
  rating: z.coerce
    .number({ error: "Elige una puntuación" })
    .int()
    .min(1, "La puntuación mínima es 1")
    .max(5, "La puntuación máxima es 5"),
  title: singleLineText.pipe(z.string().min(3, "El título es demasiado corto").max(80)),
  content: multilineText.pipe(z.string().min(20, "La review debe tener al menos 20 caracteres").max(800)),
});

export const createReviewSchema = reviewSchema.extend({ profileId: entityIdSchema });

export type ReviewInput = z.output<typeof reviewSchema>;
export type ReviewFormValues = z.input<typeof reviewSchema>;

export const reviewReplySchema = z.object({
  content: multilineText.pipe(
    z.string().min(8, "La respuesta es demasiado corta").max(800, "La respuesta es demasiado larga"),
  ),
});

export type ReviewReplyInput = z.output<typeof reviewReplySchema>;

export const reportSchema = z
  .object({
    profileId: entityIdSchema.optional(),
    reviewId: entityIdSchema.optional(),
    reason: singleLineText.pipe(z.string().min(3, "Selecciona o escribe un motivo").max(120)),
    details: multilineText.pipe(z.string().max(800)).optional(),
  })
  .superRefine((value, ctx) => {
    if (Number(Boolean(value.profileId)) + Number(Boolean(value.reviewId)) !== 1) {
      ctx.addIssue({ code: "custom", message: "Debes reportar un perfil o una review", path: ["profileId"] });
    }
  });

export type ReportInput = z.output<typeof reportSchema>;

// ─── Cuentas ────────────────────────────────────────────────────────────────

// El login no aplica la política de contraseñas del registro: solo comprueba que haya una.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Introduce tu contraseña").max(72),
});

export type LoginInput = z.output<typeof loginSchema>;

export const registerSchema = z.object({
  name: singleLineText.pipe(z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(80)),
  email: emailSchema,
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    // bcrypt ignora a partir del byte 72.
    .max(72, "La contraseña es demasiado larga"),
  // Nadie puede registrarse como ADMIN desde fuera.
  role: z.enum(["USER", "ADVERTISER"], { error: "Selecciona el tipo de cuenta" }),
});

export type RegisterInput = z.output<typeof registerSchema>;

// ─── Moderación (panel de administración) ───────────────────────────────────

export const moderationSchema = z
  .object({
    profileId: entityIdSchema,
    action: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
    reason: multilineText.pipe(z.string().max(500)).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.action === "REJECTED" && !value.reason) {
      ctx.addIssue({ code: "custom", message: "Debes indicar un motivo para rechazar", path: ["reason"] });
    }
  });

export type ModerationInput = z.output<typeof moderationSchema>;

export const reviewModerationSchema = z.object({
  reviewId: entityIdSchema,
  action: z.enum(["APPROVED", "REJECTED"]),
});

export const reportResolutionSchema = z.object({
  reportId: entityIdSchema,
  action: z.enum(["RESOLVED", "DISMISSED"]),
});

export const featuredToggleSchema = z.object({
  profileId: entityIdSchema,
  featured: z.enum(["true", "false"]).transform((value) => value === "true"),
});

// ─── Parámetros de rutas y API ───────────────────────────────────────────────

export const routeIdSchema = z.object({ id: entityIdSchema });

export const deleteUploadSchema = z.object({
  storagePath: singleLineText.pipe(z.string().min(1, "Ruta de imagen inválida").max(500)),
});

export const profileEngagementSchema = z.object({
  event: z.enum(["VIEW", "WHATSAPP", "PHONE", "EMAIL"]),
});
