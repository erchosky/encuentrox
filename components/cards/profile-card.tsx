import Image from "next/image";
import Link from "next/link";
import { MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ProfileCardData } from "@/lib/profiles/types";
import { formatRating, formatRelativeDate } from "@/lib/utils";

/** Imagen arriba y datos debajo: nada tapa la foto y el texto siempre se lee sobre fondo liso. */
export function ProfileCard({ profile }: { profile: ProfileCardData }) {
  return (
    <Link href={`/perfil/${profile.slug}`} className="group block h-full rounded-xl">
      <Card className="flex h-full flex-col overflow-hidden transition-colors group-hover:border-white/30">
        <div className="relative aspect-4/3 overflow-hidden">
          <Image
            src={profile.image}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-3 top-3 flex flex-wrap gap-2">
            {profile.isFeatured ? (
              <Badge variant="featured">
                <Sparkles className="mr-1 h-3 w-3" aria-hidden="true" />
                Destacada
              </Badge>
            ) : null}
            {profile.isVerified ? (
              <Badge variant="verified">
                <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                Verificada
              </Badge>
            ) : null}
            {profile.isNew ? <Badge>Nueva</Badge> : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xl font-bold leading-tight">
              {profile.displayName}, {profile.age}
            </h3>
            {profile.reviewsCount > 0 ? (
              <p className="flex shrink-0 items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
                <span className="font-semibold">{formatRating(profile.rating)}</span>
                <span className="text-muted">({profile.reviewsCount})</span>
              </p>
            ) : (
              <p className="shrink-0 text-sm text-muted">Sin reseñas</p>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {profile.neighborhood}, {profile.city}
          </p>
          <p className="mt-3 line-clamp-2 text-sm">{profile.title}</p>
          <p className="mt-auto flex justify-between gap-3 pt-4 text-sm text-muted">
            <span>{profile.category}</span>
            {profile.lastActiveAt ? <span>{formatRelativeDate(profile.lastActiveAt)}</span> : null}
          </p>
        </div>
      </Card>
    </Link>
  );
}
