import { NextResponse } from "next/server";
import { getServerAuthSession } from "@/lib/auth/session";
import { enforceRateLimit, handleApi, HOUR_MS, parseJsonBody, unwrapResult } from "@/lib/http/api";
import { createReport } from "@/lib/reviews/reports";
import { getClientIp } from "@/lib/security/client";
import { reportSchema } from "@/lib/validations";

/** Reporte de un perfil o review; admite usuarios anónimos. */
export function POST(request: Request) {
  return handleApi(async () => {
    const session = await getServerAuthSession();
    const input = await parseJsonBody(request, reportSchema, "Reporte inválido");
    const reporterId = session?.user?.id ?? null;
    enforceRateLimit({ scope: "report", request, userId: reporterId, limit: 8, windowMs: HOUR_MS, message: "Demasiados reportes." });

    const { report, status } = unwrapResult(await createReport({ input, reporterId, ip: getClientIp(request) }));
    return NextResponse.json({ ok: true, report: { status: report.status } }, { status });
  }, "No se pudo enviar el reporte");
}
