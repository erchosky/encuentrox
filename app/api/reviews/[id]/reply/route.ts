import { NextResponse } from "next/server";
import { handleApi, parseJsonBody, parseWith, requireProfileManager, unwrapResult } from "@/lib/http/api";
import { replyToApprovedReview } from "@/lib/reviews/reviews";
import { reviewReplySchema, routeIdSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** Respuesta del propietario del perfil a una review aprobada. */
export function POST(request: Request, { params }: RouteContext) {
  return handleApi(async () => {
    const session = await requireProfileManager("No tienes permisos para responder reviews");
    const { id } = parseWith(routeIdSchema, await params, "Review inválida");
    const input = await parseJsonBody(request, reviewReplySchema, "Respuesta inválida");

    unwrapResult(await replyToApprovedReview({ reviewId: id, ownerId: session.user.id, input }));
    return NextResponse.json({ ok: true });
  }, "No se pudo guardar la respuesta");
}
