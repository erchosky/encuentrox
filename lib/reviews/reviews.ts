import prisma from "@/lib/db/prisma";
import { ProfileStatus, ReviewStatus } from "@/lib/generated/prisma/enums";
import { hashClientValue } from "@/lib/security/client";
import { sanitizeMultilineText, sanitizeSingleLineText } from "@/lib/security/sanitize";
import type { ReviewInput, ReviewReplyInput } from "@/lib/validations";

/** Una misma persona (usuario o IP) solo puede dejar una review por perfil y día. */
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

export async function createPendingReview({
  profileId,
  authorId,
  ip,
  input,
}: {
  profileId: string;
  authorId: string | null;
  ip: string;
  input: ReviewInput;
}) {
  const ipHash = hashClientValue(ip);
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { ownerId: true, status: true, slug: true },
  });

  if (!profile || profile.status !== ProfileStatus.APPROVED) {
    return { error: "El perfil no acepta reviews públicas", status: 404 as const };
  }
  if (authorId && profile.ownerId === authorId) {
    return { error: "No puedes dejar una review a tu propio perfil", status: 403 as const };
  }

  const recent = await prisma.review.findFirst({
    where: {
      profileId,
      createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      OR: [...(authorId ? [{ authorId }] : []), { ipHash }],
    },
    select: { id: true },
  });
  if (recent) {
    return { error: "Ya has enviado una review reciente para este perfil", status: 429 as const };
  }

  const review = await prisma.review.create({
    data: {
      profileId,
      authorId,
      ipHash,
      rating: input.rating,
      title: sanitizeSingleLineText(input.title),
      content: sanitizeMultilineText(input.content),
      status: ReviewStatus.PENDING,
    },
    select: { id: true, status: true },
  });

  return { review, slug: profile.slug, status: 201 as const };
}

export async function replyToApprovedReview({
  reviewId,
  ownerId,
  input,
}: {
  reviewId: string;
  ownerId: string;
  input: ReviewReplyInput;
}) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { status: true, profile: { select: { ownerId: true } } },
  });

  if (!review) {
    return { error: "Review no encontrada", status: 404 as const };
  }
  if (review.profile.ownerId !== ownerId) {
    return { error: "No puedes responder reviews de perfiles que no son tuyos", status: 403 as const };
  }
  if (review.status !== ReviewStatus.APPROVED) {
    return { error: "Solo puedes responder reviews aprobadas", status: 403 as const };
  }

  const content = sanitizeMultilineText(input.content);
  const reply = await prisma.reviewReply.upsert({
    where: { reviewId },
    update: { profileOwnerId: ownerId, content },
    create: { reviewId, profileOwnerId: ownerId, content },
    select: { id: true },
  });

  return { reply, status: 200 as const };
}
