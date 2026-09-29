import { NextResponse } from "next/server";
import { getServerAuthSession } from "@/lib/auth/session";
import { enforceRateLimit, handleApi, HOUR_MS, parseJsonBody, unwrapResult } from "@/lib/http/api";
import { createPendingReview } from "@/lib/reviews/reviews";
import { getClientIp } from "@/lib/security/client";
import { createReviewSchema } from "@/lib/validations";

/** Nueva review; queda pendiente de moderación. */
export function POST(request: Request) {
  return handleApi(async () => {
    const session = await getServerAuthSession();
    const { profileId, ...input } = await parseJsonBody(request, createReviewSchema, "Review inválida");
    const authorId = session?.user?.id ?? null;
    enforceRateLimit({ scope: "review", request, userId: authorId, limit: 5, windowMs: HOUR_MS, message: "Demasiadas reviews." });

    const { review, slug, status } = unwrapResult(
      await createPendingReview({ profileId, authorId, ip: getClientIp(request), input }),
    );
    return NextResponse.json({ ok: true, review: { status: review.status }, slug }, { status });
  }, "No se pudo enviar la review");
}
