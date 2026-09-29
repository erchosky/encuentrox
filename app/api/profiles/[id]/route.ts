import { NextResponse } from "next/server";
import {
  enforceRateLimit,
  handleApi,
  HOUR_MS,
  parseJsonBody,
  parseWith,
  requireProfileManager,
  unwrapResult,
} from "@/lib/http/api";
import { updateOwnedProfile } from "@/lib/profiles/write";
import { publishProfileSchema, routeIdSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** Edita un perfil propio y lo devuelve a moderación. */
export function PATCH(request: Request, { params }: RouteContext) {
  return handleApi(async () => {
    const session = await requireProfileManager("No tienes permisos para editar perfiles");
    const { id } = parseWith(routeIdSchema, await params, "Perfil inválido");
    const input = await parseJsonBody(request, publishProfileSchema);
    enforceRateLimit({
      scope: "publish-profile",
      request,
      userId: session.user.id,
      limit: 10,
      windowMs: HOUR_MS,
      message: "Demasiadas publicaciones o ediciones.",
    });

    const { profile } = unwrapResult(await updateOwnedProfile(id, session.user.id, input));
    return NextResponse.json({ ok: true, profile: { slug: profile.slug, status: profile.status } });
  }, "No se pudo actualizar el perfil");
}
