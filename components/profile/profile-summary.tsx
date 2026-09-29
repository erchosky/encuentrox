import { MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { ProfileDetailData } from "@/lib/profiles/types";
import { formatRating } from "@/lib/utils";

export function ProfileSummary({ profile }: { profile: ProfileDetailData }) {
  const zoneSearch = new URLSearchParams({ city: profile.city, neighborhood: profile.neighborhood, sort: "recommended" });
  const categorySearch = new URLSearchParams({ category: profile.categorySlug, sort: "recommended" });

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5 md:p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {profile.isVerified ? (
          <Badge variant="verified">
            <ShieldCheck className="mr-1 h-3 w-3" />
            Verificada
          </Badge>
        ) : null}
        {profile.isFeatured ? (
          <Badge variant="featured">
            <Sparkles className="mr-1 h-3 w-3" />
            Destacada
          </Badge>
        ) : null}
        <Badge variant="muted">{profile.category}</Badge>
      </div>

      <h1 className="text-4xl font-black md:text-6xl">
        {profile.displayName}, {profile.age}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/72">
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {profile.neighborhood}, {profile.city}
        </p>
        <p className="flex items-center gap-2">
          <Star className="h-4 w-4 fill-gold text-gold" />
          {formatRating(profile.rating)} · {profile.reviewsCount} reviews
        </p>
      </div>

      <p className="mt-5 text-lg font-semibold text-white/90">{profile.title}</p>
      <p className="mt-3 whitespace-pre-line leading-7 text-white/72">{profile.description}</p>

      {profile.tags.length > 0 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {profile.tags.map((tag) => (
            <Badge key={tag} variant="muted">
              #{tag}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-primary">
        <Link href={`/buscar?${zoneSearch}`}>Explorar {profile.neighborhood}</Link>
        <Link href={`/buscar?${categorySearch}`}>Ver categoría</Link>
      </div>
    </div>
  );
}
