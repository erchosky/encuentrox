import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApproximateLocation } from "@/components/profile/approximate-location";
import { ProfileContactActions } from "@/components/profile/contact-actions";
import { ProfileGallery } from "@/components/profile/profile-gallery";
import { ProfileSummary } from "@/components/profile/profile-summary";
import { ReportForm } from "@/components/profile/report-form";
import { ReviewForm } from "@/components/profile/review-form";
import { ReviewList } from "@/components/profile/review-list";
import { SimilarProfiles } from "@/components/profile/similar-profiles";
import { Card } from "@/components/ui/card";
import { getPublicProfileBySlug, getSimilarProfiles } from "@/lib/profiles/queries";

type ProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);

  if (!profile) {
    return { title: "Perfil no disponible | EncuentroX" };
  }

  return {
    title: `${profile.displayName}, ${profile.age} | ${profile.neighborhood}, ${profile.city} | EncuentroX`,
    description: `${profile.title}. Perfil aprobado en ${profile.neighborhood}, ${profile.city}, con reviews moderadas y contacto seguro.`,
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const similarProfiles = await getSimilarProfiles(profile);
  const gallery = profile.images.length > 0 ? profile.images : [{ url: profile.image, alt: profile.displayName }];
  const contact = { profileId: profile.id, whatsapp: profile.whatsapp, phone: profile.phone, email: profile.email };

  return (
    <div className="container-page pb-24 pt-6 md:pt-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <ProfileGallery images={gallery} />

        <aside className="space-y-5">
          <ProfileSummary profile={profile} />
          <ProfileContactActions {...contact} trackView />
          <ApproximateLocation city={profile.city} neighborhood={profile.neighborhood} />
        </aside>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Reviews aprobadas</h2>
                <p className="mt-1 text-sm text-white/55">Solo aparecen tras moderación.</p>
              </div>
              <ReportForm profileId={profile.id} buttonLabel="Reportar perfil" />
            </div>
            <ReviewList reviews={profile.reviews} />
          </Card>
        </section>

        <aside>
          <Card className="p-5">
            <h2 className="text-xl font-bold">Dejar review</h2>
            <p className="mt-2 text-sm text-white/55">Tu review quedará pendiente de moderación antes de publicarse.</p>
            <div className="mt-5">
              <ReviewForm profileId={profile.id} />
            </div>
          </Card>
        </aside>
      </div>

      <div className="mt-12 space-y-10">
        <SimilarProfiles
          title="Más perfiles en la misma zona"
          description="Opciones cercanas dentro del mismo barrio o zona aproximada."
          profiles={similarProfiles.sameNeighborhood}
        />
        <SimilarProfiles
          title="Perfiles de la misma categoría"
          description="Perfiles relacionados para seguir explorando dentro del mismo tipo de ficha."
          profiles={similarProfiles.sameCategory}
        />
        <SimilarProfiles
          title="Mejor valorados cerca"
          description="Perfiles con mejor reputación pública en la misma ciudad."
          profiles={similarProfiles.bestRatedNearby}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-background/95 p-3 backdrop-blur-sm lg:hidden">
        <div className="container-page">
          <ProfileContactActions {...contact} mobile />
        </div>
      </div>
    </div>
  );
}
