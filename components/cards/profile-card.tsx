import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GalleryHorizontal, MapPin, MessageSquareReply, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ProfileCardData } from "@/lib/profiles/types";
import { formatRating, formatRelativeDate } from "@/lib/utils";

export function ProfileCard({ profile }: { profile: ProfileCardData }) {
  return (
    <Link href={`/perfil/${profile.slug}`} className="block h-full">
      <Card className="group h-full overflow-hidden border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-white/20">
        <div className="relative aspect-4/5 overflow-hidden">
          <Image
            src={profile.image}
            alt={profile.displayName}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />

          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,10,18,0.08),rgba(7,10,18,0.16)_35%,rgba(7,10,18,0.88))]" />

          <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {profile.isFeatured ? (
                <Badge variant="featured">
                  <Sparkles className="mr-1 h-3 w-3" />
                  Destacada
                </Badge>
              ) : null}
              {profile.isVerified ? (
                <Badge variant="verified">
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  Verificada
                </Badge>
              ) : null}
              {profile.isNew ? <Badge variant="muted">Nueva</Badge> : null}
              {profile.hasReviews ? <Badge variant="muted">Con reviews</Badge> : null}
              {profile.galleryComplete ? (
                <Badge variant="muted">
                  <GalleryHorizontal className="mr-1 h-3 w-3" />
                  Galería completa
                </Badge>
              ) : null}
              {profile.respondsToReviews ? (
                <Badge variant="muted">
                  <MessageSquareReply className="mr-1 h-3 w-3" />
                  Responde reviews
                </Badge>
              ) : null}
            </div>

            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/80 backdrop-blur-sm">
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-4">
            <div className="rounded-[1.6rem] border border-white/10 bg-black/35 p-4 backdrop-blur-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">{profile.category}</p>
                  <h3 className="mt-2 text-2xl font-black leading-tight">
                    {profile.displayName}, {profile.age}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-white/72">
                    <MapPin className="h-4 w-4" />
                    {profile.neighborhood}, {profile.city}
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-right">
                  <p className="flex items-center justify-end gap-1 text-sm font-bold">
                    <Star className="h-4 w-4 fill-gold text-gold" />
                    {formatRating(profile.rating)}
                  </p>
                  <p className="text-[11px] text-white/55">{profile.reviewsCount} reviews</p>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-white/74">{profile.title}</p>
              {profile.lastActiveAt ? (
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-white/45">
                  {formatRelativeDate(profile.lastActiveAt)}
                </p>
              ) : null}
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-white">
                Ver perfil
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 p-4 pt-3">
          {profile.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="muted">
              #{tag}
            </Badge>
          ))}
        </div>
      </Card>
    </Link>
  );
}
