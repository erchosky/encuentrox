import { createHmac } from "node:crypto";

type HeaderSource =
  | Request
  | Headers
  | {
      headers?: Headers | Record<string, string | string[] | undefined>;
    };

function readHeader(source: HeaderSource, key: string) {
  if (source instanceof Request) {
    return source.headers.get(key);
  }

  if (source instanceof Headers) {
    return source.get(key);
  }

  const headers = source.headers;
  if (!headers) {
    return null;
  }

  if (headers instanceof Headers) {
    return headers.get(key);
  }

  const matchingKey = Object.keys(headers).find((candidate) => candidate.toLowerCase() === key.toLowerCase());
  const value = matchingKey ? headers[matchingKey] : undefined;
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/**
 * IP del cliente según las cabeceras del proxy. Solo es fiable detrás de un proxy
 * que sobrescriba `x-forwarded-for` (Vercel, Nginx, Cloudflare...).
 */
export function getClientIp(source: HeaderSource) {
  const forwardedFor = readHeader(source, "x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return readHeader(source, "x-real-ip")?.trim() || "unknown";
}

function hashingKey() {
  const key = process.env.IP_HASH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!key && process.env.NODE_ENV === "production") {
    throw new Error("IP_HASH_SECRET o NEXTAUTH_SECRET deben estar configurados");
  }
  return key || "encuentrox-dev-only";
}

/**
 * Seudonimiza IPs y otros identificadores con HMAC-SHA256. Un SHA-256 sin clave de
 * una IPv4 se revierte probando las ~4.300 millones de IPs posibles en minutos.
 */
export function hashClientValue(value: string) {
  return createHmac("sha256", hashingKey()).update(value).digest("hex");
}
