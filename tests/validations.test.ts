import assert from "node:assert/strict";
import test from "node:test";
import {
  moderationSchema,
  publishProfileSchema,
  registerSchema,
  reportSchema,
  reviewSchema,
} from "@/lib/validations";

const validProfile = {
  displayName: "Alma",
  age: "25",
  title: "Perfil editorial de demostración",
  city: "Madrid",
  zone: "Centro",
  category: "Creadores/as +18",
  description: "Descripción segura con longitud suficiente para validar correctamente el perfil.",
  contactEmail: "demo@example.com",
  acceptAdultPolicy: true,
} as const;

test("el registro nunca permite crear un administrador", () => {
  const result = registerSchema.safeParse({
    name: "Persona demo",
    email: "demo@example.com",
    password: "password-seguro",
    role: "ADMIN",
  });
  assert.equal(result.success, false);
});

test("el registro normaliza el email", () => {
  const result = registerSchema.parse({
    name: "  Persona   demo ",
    email: "  DEMO@Example.COM ",
    password: "password-seguro",
    role: "USER",
  });
  assert.equal(result.email, "demo@example.com");
  assert.equal(result.name, "Persona demo");
});

test("un perfil válido convierte la edad a número", () => {
  const result = publishProfileSchema.parse(validProfile);
  assert.equal(result.age, 25);
});

test("un perfil exige mayoría de edad y aceptar la política +18", () => {
  assert.equal(publishProfileSchema.safeParse({ ...validProfile, age: 17 }).success, false);
  assert.equal(publishProfileSchema.safeParse({ ...validProfile, acceptAdultPolicy: false }).success, false);
});

test("un perfil necesita al menos una vía de contacto", () => {
  const result = publishProfileSchema.safeParse({ ...validProfile, contactEmail: "" });
  assert.equal(result.success, false);
  assert.deepEqual(result.error?.issues[0]?.path, ["whatsapp"]);
});

test("un perfil necesita exactamente una imagen principal", () => {
  const images = [
    { url: "https://example.com/a.jpg", order: 0, isPrimary: true },
    { url: "https://example.com/b.jpg", order: 1, isPrimary: true },
  ];
  assert.equal(publishProfileSchema.safeParse({ ...validProfile, images }).success, false);
  images[1].isPrimary = false;
  assert.equal(publishProfileSchema.safeParse({ ...validProfile, images }).success, true);
});

test("las imágenes solo se aceptan por HTTPS", () => {
  const images = [{ url: "http://example.com/a.jpg", order: 0, isPrimary: true }];
  assert.equal(publishProfileSchema.safeParse({ ...validProfile, images }).success, false);
});

test("una review limita la puntuación entre 1 y 5", () => {
  const review = { title: "Muy bien", content: "Contenido suficientemente largo para la review." };
  assert.equal(reviewSchema.safeParse({ ...review, rating: 6 }).success, false);
  assert.equal(reviewSchema.safeParse({ ...review, rating: "4" }).success, true);
});

test("un reporte apunta exactamente a un recurso", () => {
  const profileId = "clx0000000000000000000000";
  const reviewId = "clx0000000000000000000001";

  assert.equal(reportSchema.safeParse({ reason: "spam" }).success, false);
  assert.equal(reportSchema.safeParse({ profileId, reviewId, reason: "spam" }).success, false);
  assert.equal(reportSchema.safeParse({ profileId, reason: "spam" }).success, true);
});

test("rechazar un perfil exige motivo; aprobarlo no", () => {
  const profileId = "clx0000000000000000000000";
  assert.equal(moderationSchema.safeParse({ profileId, action: "REJECTED", reason: "" }).success, false);
  assert.equal(moderationSchema.safeParse({ profileId, action: "REJECTED", reason: "Fotos" }).success, true);
  assert.equal(moderationSchema.safeParse({ profileId, action: "APPROVED" }).success, true);
});
