import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { ContactClickType, ProfileStatus } from "@/lib/generated/prisma/enums";
import { ApiError, enforceRateLimit, handleApi, HOUR_MS, parseJsonBody, parseWith } from "@/lib/http/api";
import { registerContactClick, registerProfileView } from "@/lib/profiles/metrics";
import { profileEngagementSchema, routeIdSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** Registra una visita o un click de contacto en un perfil público. */
export function POST(request: Request, { params }: RouteContext) {
  return handleApi(async () => {
    const { id } = parseWith(routeIdSchema, await params, "Perfil inválido");
    const { event } = await parseJsonBody(request, profileEngagementSchema, "Evento inválido");

    const profile = await prisma.profile.findUnique({ where: { id }, select: { id: true, status: true } });
    if (profile?.status !== ProfileStatus.APPROVED) {
      throw new ApiError("Perfil no disponible", 404);
    }

    enforceRateLimit({
      scope: `engagement:${profile.id}:${event}`,
      request,
      limit: event === "VIEW" ? 120 : 30,
      windowMs: HOUR_MS,
      message: "Demasiados eventos.",
    });

    if (event === "VIEW") {
      await registerProfileView(profile.id, request);
    } else {
      await registerContactClick(profile.id, ContactClickType[event], request);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  }, "No se pudo registrar el evento");
}
