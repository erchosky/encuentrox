import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_PROFILE_IMAGE_URLS } from "@/lib/profiles/constants";
import { findDisallowedImage } from "@/lib/profiles/images";
import { sortProfiles } from "@/lib/profiles/sorting";
import type { ProfileCardData } from "@/lib/profiles/types";
import { normalizeSearchFilters } from "@/lib/search/filters";
import { countBy, findBySlug, slugify } from "@/lib/utils";

function card(overrides: Partial<ProfileCardData>) {
  return {
    id: "id",
    rating: 0,
    reviewsCount: 0,
    hasReviews: false,
    isVerified: false,
    isFeatured: false,
    viewCount: 0,
    contactClickCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    publishedAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: null,
    ...overrides,
  } as ProfileCardData;
}

test("slugify elimina acentos y símbolos", () => {
  assert.equal(slugify("Chamberí & Gràcia"), "chamberi-gracia");
  assert.equal(findBySlug(["Plaza Castilla", "Chamberí"], "chamberi"), "Chamberí");
  assert.equal(findBySlug(["Madrid"], "%E0%A4%A"), undefined);
});

test("countBy agrupa y ordena de mayor a menor", () => {
  const groups = countBy(["a", "b", "b"], (value) => value, (value) => ({ value }));
  assert.deepEqual(groups, [
    { value: "b", count: 2 },
    { value: "a", count: 1 },
  ]);
});

test("ordenar por valoración no muta la lista original", () => {
  const profiles = [card({ id: "1", rating: 3 }), card({ id: "2", rating: 5 })];
  assert.deepEqual(
    sortProfiles(profiles, "rating").map((profile) => profile.id),
    ["2", "1"],
  );
  assert.equal(profiles[0].id, "1");
});

test("el orden recomendado prioriza destacados y verificados", () => {
  const profiles = [
    card({ id: "plain" }),
    card({ id: "verified", isVerified: true }),
    card({ id: "featured", isFeatured: true }),
  ];
  assert.deepEqual(
    sortProfiles(profiles, "recommended").map((profile) => profile.id),
    ["featured", "verified", "plain"],
  );
});

test("los filtros aceptan alias en español", () => {
  const filters = normalizeSearchFilters({ ciudad: "Madrid", verificados: "1", orden: "rating" });
  assert.equal(filters.city, "Madrid");
  assert.equal(filters.verified, true);
  assert.equal(filters.sort, "rating");
});

test("no se aceptan imágenes externas ni de otros usuarios", () => {
  const image = (url: string, storagePath?: string) => ({ url, order: 0, isPrimary: true, storagePath });

  assert.equal(findDisallowedImage([image(DEFAULT_PROFILE_IMAGE_URLS[0])], "user-1"), undefined);
  assert.ok(findDisallowedImage([image("https://evil.example/x.jpg")], "user-1"));
  assert.ok(findDisallowedImage([image("https://cdn.example/x.jpg", "user-2/x.jpg")], "user-1"));
  assert.equal(
    findDisallowedImage([image("https://old.example/x.jpg")], "user-1", ["https://old.example/x.jpg"]),
    undefined,
  );
});
