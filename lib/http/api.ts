import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import type { z } from "zod";
import { canManageProfiles } from "@/lib/auth/roles";
import { getServerAuthSession } from "@/lib/auth/session";
import { applyRateLimit, createRateLimitKey } from "@/lib/security/rate-limit";

/**
 * Utilidades comunes de los Route Handlers: respuestas de error homogéneas,
 * autenticación, validación del cuerpo y rate limiting.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Ejecuta el handler y convierte `ApiError` y errores inesperados en JSON. */
export async function handleApi(handler: () => Promise<Response>, fallbackMessage: string) {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) {
      return jsonError(error.message, error.status);
    }
    console.error(fallbackMessage, error);
    return jsonError(fallbackMessage, 500);
  }
}

export async function requireApiUser(): Promise<Session> {
  const session = await getServerAuthSession();
  if (!session?.user) {
    throw new ApiError("Necesitas iniciar sesión", 401);
  }
  return session;
}

export async function requireProfileManager(forbiddenMessage: string): Promise<Session> {
  const session = await requireApiUser();
  if (!canManageProfiles(session.user.role)) {
    throw new ApiError(forbiddenMessage, 403);
  }
  return session;
}

/** Lee y valida el JSON del cuerpo. Devuelve el primer mensaje de error de Zod. */
export async function parseJsonBody<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
  invalidMessage = "Datos inválidos",
): Promise<z.output<Schema>> {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(parsed.error.issues[0]?.message ?? invalidMessage, 400);
  }
  return parsed.data;
}

export function parseWith<Schema extends z.ZodType>(
  schema: Schema,
  value: unknown,
  invalidMessage: string,
): z.output<Schema> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError(invalidMessage, 400);
  }
  return parsed.data;
}

export function enforceRateLimit({
  scope,
  request,
  userId,
  limit,
  windowMs,
  message,
}: {
  scope: string;
  request: Request;
  userId?: string | null;
  limit: number;
  windowMs: number;
  message: string;
}) {
  const result = applyRateLimit({
    scope,
    key: createRateLimitKey({ request, userId }),
    limit,
    windowMs,
  });

  if (!result.success) {
    throw new ApiError(`${message} Espera ${result.retryAfterSeconds} segundos.`, 429);
  }
}

/** Convierte los `{ error, status }` de la capa de dominio en excepciones HTTP. */
export function unwrapResult<T extends object>(result: T): Exclude<T, { error: string }> {
  if ("error" in result && typeof result.error === "string") {
    const status = "status" in result && typeof result.status === "number" ? result.status : 400;
    throw new ApiError(result.error, status);
  }
  return result as Exclude<T, { error: string }>;
}

export const HOUR_MS = 60 * 60 * 1000;
