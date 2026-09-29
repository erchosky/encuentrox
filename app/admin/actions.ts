"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import prisma from "@/lib/db/prisma";
import { ImageModerationStatus, ProfileStatus, ReportStatus, ReviewStatus } from "@/lib/generated/prisma/enums";
import { recomputeProfileReviewMetrics } from "@/lib/profiles/metrics";
import {
  featuredToggleSchema,
  moderationSchema,
  reportResolutionSchema,
  reviewModerationSchema,
} from "@/lib/validations";

export type ModerationFormState = { error: string | null };

/** Rutas públicas que muestran perfiles y deben refrescarse tras moderar. */
function revalidateCatalog(slug?: string) {
  for (const path of ["/admin", "/dashboard", "/", "/buscar", "/zonas", "/categorias"]) {
    revalidatePath(path);
  }
  if (slug) {
    revalidatePath(`/perfil/${slug}`);
  }
}

const PROFILE_STATUS_BY_ACTION = {
  APPROVED: ProfileStatus.APPROVED,
  REJECTED: ProfileStatus.REJECTED,
  SUSPENDED: ProfileStatus.SUSPENDED,
} as const;

/**
 * Aprueba, rechaza o suspende un perfil. Devuelve el error como estado del
 * formulario (p. ej. rechazar sin motivo) en vez de tumbar el panel entero.
 */
export async function moderateProfileAction(
  _previous: ModerationFormState,
  formData: FormData,
): Promise<ModerationFormState> {
  const session = await requireAdmin("/admin");

  const parsed = moderationSchema.safeParse({
    profileId: formData.get("profileId"),
    action: formData.get("action"),
    reason: formData.get("reason") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Moderación inválida" };
  }

  const { profileId, action } = parsed.data;
  const reason = parsed.data.reason || null;
  const profile = await prisma.profile.findUnique({ where: { id: profileId }, select: { id: true, slug: true } });
  if (!profile) {
    return { error: "El perfil ya no existe" };
  }

  await prisma.$transaction([
    prisma.profile.update({
      where: { id: profile.id },
      data: {
        status: PROFILE_STATUS_BY_ACTION[action],
        publishedAt: action === "APPROVED" ? new Date() : null,
        rejectedReason: action === "REJECTED" ? reason : null,
        moderationNotes: reason,
      },
    }),
    // Suspender no cambia la moderación de las fotos: el perfil deja de ser público igualmente.
    ...(action === "SUSPENDED"
      ? []
      : [
          prisma.profileImage.updateMany({
            where: { profileId: profile.id },
            data: {
              moderationStatus: action === "APPROVED" ? ImageModerationStatus.APPROVED : ImageModerationStatus.REJECTED,
            },
          }),
        ]),
    prisma.moderationLog.create({
      data: { profileId: profile.id, adminId: session.user.id, action, reason },
    }),
  ]);

  revalidateCatalog(profile.slug);
  return { error: null };
}

export async function moderateReviewAction(formData: FormData) {
  const session = await requireAdmin("/admin");
  const parsed = reviewModerationSchema.safeParse({
    reviewId: formData.get("reviewId"),
    action: formData.get("action"),
  });
  if (!parsed.success) {
    return;
  }

  const review = await prisma.review.findUnique({
    where: { id: parsed.data.reviewId },
    select: { id: true, profile: { select: { id: true, slug: true } } },
  });
  if (!review) {
    return;
  }

  const approved = parsed.data.action === "APPROVED";
  await prisma.$transaction(async (transaction) => {
    await transaction.review.update({
      where: { id: review.id },
      data: { status: approved ? ReviewStatus.APPROVED : ReviewStatus.REJECTED },
    });
    await transaction.moderationLog.create({
      data: {
        reviewId: review.id,
        adminId: session.user.id,
        action: approved ? "APPROVED_REVIEW" : "REJECTED_REVIEW",
      },
    });
    await recomputeProfileReviewMetrics(review.profile.id, transaction);
  });

  revalidateCatalog(review.profile.slug);
}

export async function toggleFeaturedAction(formData: FormData) {
  const session = await requireAdmin("/admin");
  const parsed = featuredToggleSchema.safeParse({
    profileId: formData.get("profileId"),
    featured: formData.get("featured"),
  });
  if (!parsed.success) {
    return;
  }

  const { profileId, featured } = parsed.data;
  const profile = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.profile.update({
      where: { id: profileId },
      data: { isFeatured: featured },
      select: { id: true, slug: true },
    });
    await transaction.moderationLog.create({
      data: { profileId: updated.id, adminId: session.user.id, action: featured ? "FEATURED_ON" : "FEATURED_OFF" },
    });
    return updated;
  });

  revalidateCatalog(profile.slug);
}

export async function resolveReportAction(formData: FormData) {
  const session = await requireAdmin("/admin");
  const parsed = reportResolutionSchema.safeParse({
    reportId: formData.get("reportId"),
    action: formData.get("action"),
  });
  if (!parsed.success) {
    return;
  }

  const resolved = parsed.data.action === "RESOLVED";
  await prisma.$transaction(async (transaction) => {
    const report = await transaction.report.update({
      where: { id: parsed.data.reportId },
      data: { status: resolved ? ReportStatus.RESOLVED : ReportStatus.DISMISSED },
      select: { id: true },
    });
    await transaction.moderationLog.create({
      data: {
        reportId: report.id,
        adminId: session.user.id,
        action: resolved ? "RESOLVED_REPORT" : "DISMISSED_REPORT",
      },
    });
  });

  revalidatePath("/admin");
}
