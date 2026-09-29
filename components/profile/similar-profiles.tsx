import { ProfileCard } from "@/components/cards/profile-card";
import type { ProfileCardData } from "@/lib/profiles/types";

export function SimilarProfiles({
  title,
  description,
  profiles,
}: {
  title: string;
  description: string;
  profiles: ProfileCardData[];
}) {
  if (profiles.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-black">{title}</h2>
        <p className="mt-1 text-sm text-white/60">{description}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {profiles.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>
    </section>
  );
}
