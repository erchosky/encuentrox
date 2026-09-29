import type { SearchSort } from "@/lib/search/filters";
import type { ProfileCardData } from "@/lib/profiles/types";

const publishedTime = (profile: ProfileCardData) => Date.parse(profile.publishedAt ?? profile.createdAt);
const activityTime = (profile: ProfileCardData) =>
  Date.parse(profile.lastActiveAt ?? profile.publishedAt ?? profile.createdAt);

type Comparator = (a: ProfileCardData, b: ProfileCardData) => number;

const comparators: Record<SearchSort, Comparator> = {
  recommended: (a, b) =>
    Number(b.isFeatured) - Number(a.isFeatured) ||
    Number(b.isVerified) - Number(a.isVerified) ||
    Number(b.hasReviews) - Number(a.hasReviews) ||
    b.reviewsCount - a.reviewsCount ||
    activityTime(b) - activityTime(a) ||
    b.rating - a.rating ||
    b.contactClickCount - a.contactClickCount ||
    publishedTime(b) - publishedTime(a),
  rating: (a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount || publishedTime(b) - publishedTime(a),
  reviews: (a, b) => b.reviewsCount - a.reviewsCount || b.rating - a.rating || publishedTime(b) - publishedTime(a),
  featured: (a, b) =>
    Number(b.isFeatured) - Number(a.isFeatured) ||
    b.rating - a.rating ||
    b.contactClickCount - a.contactClickCount ||
    publishedTime(b) - publishedTime(a),
  views: (a, b) => b.viewCount - a.viewCount || b.contactClickCount - a.contactClickCount || b.rating - a.rating,
  contactClicks: (a, b) =>
    b.contactClickCount - a.contactClickCount || b.viewCount - a.viewCount || b.rating - a.rating,
  recent: (a, b) => publishedTime(b) - publishedTime(a),
};

/** Devuelve una copia ordenada; no muta la lista original. */
export function sortProfiles<T extends ProfileCardData>(profiles: readonly T[], sort: SearchSort): T[] {
  return [...profiles].sort(comparators[sort]);
}
