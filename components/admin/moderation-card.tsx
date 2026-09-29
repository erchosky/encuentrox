import Image from "next/image";
import Link from "next/link";
import { toggleFeaturedAction } from "@/app/admin/actions";
import { ProfileModerationForm } from "@/components/admin/profile-moderation-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ModerationProfile } from "@/lib/admin/queries";

export type ModerationCardVariant = "pending" | "approved" | "suspended";

const VARIANTS: Record<
  ModerationCardVariant,
  {
    label: string;
    badge: "muted" | "verified" | "featured";
    actions: Array<"APPROVED" | "REJECTED" | "SUSPENDED">;
    placeholder: string;
    publicLink: boolean;
  }
> = {
  pending: {
    label: "Pendiente",
    badge: "muted",
    actions: ["APPROVED", "REJECTED"],
    placeholder: "Obligatorio para rechazar",
    publicLink: false,
  },
  approved: {
    label: "Aprobado",
    badge: "verified",
    actions: ["SUSPENDED"],
    placeholder: "Opcional para suspender",
    publicLink: true,
  },
  suspended: {
    label: "Suspendido",
    badge: "featured",
    actions: ["APPROVED", "REJECTED"],
    placeholder: "Opcional al reactivar, obligatorio para rechazar",
    publicLink: false,
  },
};

export function ModerationCard({ profile, variant }: { profile: ModerationProfile; variant: ModerationCardVariant }) {
  const config = VARIANTS[variant];

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <Badge variant={config.badge} className="mb-2">
              {config.label}
            </Badge>
            <h3 className="text-xl font-bold">{profile.displayName}</h3>
            <p className="mt-1 text-sm text-muted">
              {profile.location.city}, {profile.location.zone} · {profile.category.name}
            </p>
            {profile.images.length > 0 ? (
              <div className="mt-3 flex gap-2">
                {profile.images.map((image) => (
                  <div key={image.id} className="relative h-16 w-16 overflow-hidden rounded-2xl border border-border">
                    <Image src={image.url} alt={image.alt || profile.displayName} fill sizes="64px" className="object-cover" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            {config.publicLink ? (
              <Button asChild variant="outline">
                <Link href={`/perfil/${profile.slug}`}>Ver público</Link>
              </Button>
            ) : null}
            {variant === "approved" ? (
              <form action={toggleFeaturedAction}>
                <input type="hidden" name="profileId" value={profile.id} />
                <input type="hidden" name="featured" value={profile.isFeatured ? "false" : "true"} />
                <Button type="submit" variant="outline">
                  {profile.isFeatured ? "Quitar destacado" : "Marcar destacado"}
                </Button>
              </form>
            ) : null}
          </div>
        </div>

        <ProfileModerationForm profileId={profile.id} actions={config.actions} reasonPlaceholder={config.placeholder} />
      </div>
    </Card>
  );
}

export function ModerationSection({
  title,
  emptyMessage,
  profiles,
  total = profiles.length,
  variant,
}: {
  title: string;
  emptyMessage: string;
  profiles: ModerationProfile[];
  /** Total real en la base; la cola solo carga los primeros. */
  total?: number;
  variant: ModerationCardVariant;
}) {
  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-black">{title}</h2>
        {total > profiles.length ? (
          <p className="text-sm text-muted">
            Mostrando {profiles.length} de {total}
            {variant === "pending" ? " (los más antiguos primero)" : ""}
          </p>
        ) : null}
      </div>
      <div className="grid gap-4">
        {profiles.length === 0 ? (
          <Card className="p-5">
            <p className="text-muted">{emptyMessage}</p>
          </Card>
        ) : (
          profiles.map((profile) => <ModerationCard key={profile.id} profile={profile} variant={variant} />)
        )}
      </div>
    </section>
  );
}
