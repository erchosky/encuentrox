import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { getClientIp, hashClientValue } from "@/lib/security/client";
import { applyRateLimit, createRateLimitKey, resetRateLimit } from "@/lib/security/rate-limit";
import { sanitizeMultilineText, sanitizeSingleLineText } from "@/lib/security/sanitize";
import { detectImageMimeType, isOwnedStoragePath } from "@/lib/storage/profile-images";

test("sanitiza texto plano y conserva saltos útiles", () => {
  assert.equal(sanitizeSingleLineText("  Hola\u0000   <mundo>  "), "Hola ‹mundo›");
  assert.equal(sanitizeMultilineText("Uno  \n\n\nDos"), "Uno\n\nDos");
});

test("la IP del cliente sale de la primera entrada de x-forwarded-for", () => {
  const request = new Request("https://example.test", {
    headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
  });
  assert.equal(getClientIp(request), "203.0.113.10");
  assert.equal(getClientIp(new Headers({ "x-real-ip": "198.51.100.7" })), "198.51.100.7");
  assert.equal(getClientIp(new Headers()), "unknown");
});

test("el hash de IP usa clave (HMAC) y no es un SHA-256 reversible", () => {
  const ip = "203.0.113.10";
  const hashed = hashClientValue(ip);
  assert.match(hashed, /^[0-9a-f]{64}$/);
  assert.notEqual(hashed, createHash("sha256").update(ip).digest("hex"));
  assert.equal(hashed, hashClientValue(ip));
});

test("el limitador bloquea al superar la ventana y se puede reiniciar", () => {
  const request = new Request("https://example.test", { headers: { "x-forwarded-for": "203.0.113.10" } });
  const key = createRateLimitKey({ request, email: `${randomUUID()}@example.test` });
  const scope = `test:${randomUUID()}`;
  const attempt = () => applyRateLimit({ scope, key, limit: 2, windowMs: 60_000 }).success;

  assert.equal(attempt(), true);
  assert.equal(attempt(), true);
  assert.equal(attempt(), false);

  resetRateLimit(scope, key);
  assert.equal(attempt(), true);
});

test("detecta el tipo real de imagen por sus primeros bytes", () => {
  assert.equal(detectImageMimeType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(
    detectImageMimeType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "image/png",
  );
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  assert.equal(detectImageMimeType(webp), "image/webp");
  assert.equal(detectImageMimeType(new TextEncoder().encode("<svg onload=alert(1)>")), null);
});

test("solo se consideran propias las rutas dentro de la carpeta del usuario", () => {
  assert.equal(isOwnedStoragePath("user-1/foto.jpg", "user-1"), true);
  assert.equal(isOwnedStoragePath("user-2/foto.jpg", "user-1"), false);
  assert.equal(isOwnedStoragePath("user-1/../user-2/foto.jpg", "user-1"), false);
  assert.equal(isOwnedStoragePath("user-10/foto.jpg", "user-1"), false);
});
