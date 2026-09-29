import prisma from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { type ContactClickType, ReviewStatus } from "@/lib/generated/prisma/enums";
import { getClientIp, hashClientValue } from "@/lib/security/client";

/** Recalcula media y número de reviews aprobadas (dentro de la transacción de moderación). */
export async function recomputeProfileReviewMetrics(
  profileId: string,
  database: Prisma.TransactionClient | typeof prisma = prisma
) {
  const aggregates = await database.review.aggregate({
    where: {
      profileId,
      status: ReviewStatus.APPROVED,
    },
    _avg: {
      rating: true,
    },
    _count: {
      id: true,
    },
  });

  const reviewCount = aggregates._count.id;
  const ratingAverage = reviewCount > 0 ? aggregates._avg.rating ?? 0 : 0;

  await database.profile.update({
    where: {
      id: profileId,
    },
    data: {
      reviewCount,
      ratingAverage,
    },
  });
}

export async function registerProfileView(profileId: string, request: Request) {
  const ipHash = hashClientValue(getClientIp(request));
  const userAgent = request.headers.get("user-agent")?.slice(0, 255) ?? null;

  await prisma.profileView.create({
    data: {
      profileId,
      ipHash,
      userAgent,
    },
  });
}

export async function registerContactClick(profileId: string, type: ContactClickType, request: Request) {
  const ipHash = hashClientValue(getClientIp(request));

  await prisma.contactClick.create({
    data: {
      profileId,
      type,
      ipHash,
    },
  });
}
