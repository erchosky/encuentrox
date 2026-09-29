import { NextResponse } from "next/server";
import { enforceRateLimit, handleApi, HOUR_MS, parseJsonBody, requireProfileManager, unwrapResult } from "@/lib/http/api";
import { createProfileForOwner } from "@/lib/profiles/write";
import { publishProfileSchema } from "@/lib/validations";

/** Crea un perfil nuevo en estado PENDING. */
export function POST(request: Request) {
  return handleApi(async () => {
    const session = await requireProfileManager("No tienes permisos para publicar");
    const input = await parseJsonBody(request, publishProfileSchema);
    enforceRateLimit({
      scope: "publish-profile",
      request,
      userId: session.user.id,
      limit: 10,
      windowMs: HOUR_MS,
      message: "Demasiadas publicaciones o ediciones.",
    });

    const { profile } = unwrapResult(await createProfileForOwner(session.user.id, input));
    return NextResponse.json({ ok: true, profile: { slug: profile.slug, status: profile.status } }, { status: 201 });
  }, "No se pudo crear el perfil");
}
