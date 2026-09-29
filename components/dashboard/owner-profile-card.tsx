import Link from "next/link";
import { ReviewReplyForm } from "@/components/profile/review-reply-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { OwnerProfile } from "@/lib/dashboard/queries";
import { ProfileStatus } from "@/lib/generated/prisma/enums";
import { isEditableProfileStatus } from "@/lib/profiles/constants";

const STATUS_LABELS: Record<ProfileStatus, string> = {
  APPROVED: "Aprobado",
  PENDING: "Pendiente",
  REJECTED: "Rechazado",
  SUSPENDED: "Suspendido",
  DRAFT: "Borrador",
};

export function OwnerProfileCard({ profile, pendingReplies }: { profile: OwnerProfile; pendingReplies: number }) {
  const lastReason = profile.moderationLogs[0]?.reason;

  return (
    <Card className="p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge variant={profile.status === ProfileStatus.APPROVED ? "verified" : "muted"}>
              {STATUS_LABELS[profile.status]}
            </Badge>
            {profile.isFeatured ? <Badge variant="featured">Destacado</Badge> : null}
          </div>
          <h2 className="text-xl font-bold">
            {profile.displayName}, {profile.age}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {profile.location.zone}, {profile.location.city} · {profile.category.name}
          </p>
          <p className="mt-2 text-sm text-white/70">
            {profile.reviewCount} reseñas aprobadas · {profile._count.images} imágenes
          </p>
          {pendingReplies > 0 ? (
            <p className="mt-2 text-sm text-amber-200">{pendingReplies} reviews aprobadas esperando respuesta</p>
          ) : null}
          {lastReason ? <p className="mt-2 text-sm text-amber-200">Motivo de moderación: {lastReason}</p> : null}
        </div>

        <div className="flex flex-wrap gap-3">
          {profile.status === ProfileStatus.APPROVED ? (
            <Button asChild variant="outline">
              <Link href={`/perfil/${profile.slug}`}>Ver público</Link>
            </Button>
          ) : null}
          {isEditableProfileStatus(profile.status) ? (
            <Button asChild variant="outline">
              <Link href={`/publicar/${profile.id}`}>Editar</Link>
            </Button>
          ) : (
            <Button variant="outline" disabled title="Un perfil aprobado o suspendido no se puede editar">
              Editar
            </Button>
          )}
        </div>
      </div>

      {profile.reviews.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-border bg-white/[0.03] p-4">
          <h3 className="font-semibold">Reviews aprobadas</h3>
          <div className="mt-4 space-y-4">
            {profile.reviews.map((review) => (
              <div key={review.id} className="rounded-2xl border border-border bg-black/10 p-4">
                <p className="font-semibold">
                  {review.rating}/5 {review.title ? `· ${review.title}` : ""}
                </p>
                <p className="mt-1 text-sm text-white/50">{review.author?.name || "Miembro verificado"}</p>
                <p className="mt-2 whitespace-pre-line text-sm text-muted">{review.content}</p>
                <ReviewReplyForm reviewId={review.id} initialValue={review.reply?.content ?? ""} />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
