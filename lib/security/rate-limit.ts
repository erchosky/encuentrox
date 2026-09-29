import { getClientIp, hashClientValue } from "@/lib/security/client";

type RateLimitConfig = {
  scope: string;
  key: string;
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

/** Por encima de este tamaño se purgan las ventanas caducadas para no crecer sin límite. */
const MAX_ENTRIES_BEFORE_SWEEP = 10_000;

/**
 * Limitador en memoria por proceso. Suficiente para un único servidor; con varias
 * réplicas o serverless hace falta un almacén compartido (Redis, Upstash...).
 */
const store = (() => {
  const globalScope = globalThis as typeof globalThis & {
    __encuentroxRateLimitStore?: Map<string, RateLimitEntry>;
  };
  globalScope.__encuentroxRateLimitStore ??= new Map<string, RateLimitEntry>();
  return globalScope.__encuentroxRateLimitStore;
})();

function sweepExpired(now: number) {
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export function createRateLimitKey({
  request,
  userId,
  email,
}: {
  request?: Parameters<typeof getClientIp>[0];
  userId?: string | null;
  email?: string | null;
}) {
  const parts = [userId?.trim(), email?.trim().toLowerCase(), getClientIp(request ?? new Headers())].filter(Boolean);
  return hashClientValue(parts.join(":"));
}

export function applyRateLimit({ scope, key, limit, windowMs }: RateLimitConfig): RateLimitResult {
  const storageKey = `${scope}:${key}`;
  const now = Date.now();

  if (store.size > MAX_ENTRIES_BEFORE_SWEEP) {
    sweepExpired(now);
  }

  const existing = store.get(storageKey);

  if (!existing || existing.resetAt <= now) {
    store.set(storageKey, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  if (existing.count >= limit) {
    return { success: false, remaining: 0, retryAfterSeconds };
  }

  existing.count += 1;
  return { success: true, remaining: Math.max(0, limit - existing.count), retryAfterSeconds };
}

/** Olvida los intentos acumulados (p. ej. tras un login correcto). */
export function resetRateLimit(scope: string, key: string) {
  store.delete(`${scope}:${key}`);
}
