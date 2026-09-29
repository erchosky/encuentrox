import prisma from "@/lib/db/prisma";
import { ReportStatus } from "@/lib/generated/prisma/enums";
import { hashClientValue } from "@/lib/security/client";
import { sanitizeMultilineText, sanitizeSingleLineText } from "@/lib/security/sanitize";
import type { ReportInput } from "@/lib/validations";

const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

async function targetExists(input: ReportInput) {
  if (input.reviewId) {
    return Boolean(await prisma.review.findUnique({ where: { id: input.reviewId }, select: { id: true } }));
  }
  if (input.profileId) {
    return Boolean(await prisma.profile.findUnique({ where: { id: input.profileId }, select: { id: true } }));
  }
  return false;
}

/** Reporte de un perfil o una review; se bloquean duplicados abiertos del mismo usuario o IP. */
export async function createReport({
  input,
  reporterId,
  ip,
}: {
  input: ReportInput;
  reporterId: string | null;
  ip: string;
}) {
  const ipHash = hashClientValue(ip);

  const recent = await prisma.report.findFirst({
    where: {
      createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      status: ReportStatus.OPEN,
      profileId: input.profileId ?? null,
      reviewId: input.reviewId ?? null,
      OR: [...(reporterId ? [{ reporterId }] : []), { ipHash }],
    },
    select: { id: true },
  });
  if (recent) {
    return { error: "Ya has enviado un reporte reciente sobre este contenido", status: 429 as const };
  }

  if (!(await targetExists(input))) {
    return { error: "El contenido reportado no existe", status: 404 as const };
  }

  const report = await prisma.report.create({
    data: {
      profileId: input.profileId ?? null,
      reviewId: input.reviewId ?? null,
      reporterId,
      ipHash,
      reason: sanitizeSingleLineText(input.reason),
      details: input.details ? sanitizeMultilineText(input.details) : null,
      status: ReportStatus.OPEN,
    },
    select: { id: true, status: true },
  });

  return { report, status: 201 as const };
}
