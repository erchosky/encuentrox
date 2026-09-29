import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProfileCard } from "@/components/cards/profile-card";
import type { ProfileCardData } from "@/lib/profiles/types";

export function HomeProfileSection({
  title,
  description,
  href,
  profiles,
}: {
  title: string;
  description: string;
  href: string;
  profiles: ProfileCardData[];
}) {
  if (profiles.length === 0) {
    return null;
  }

  return (
    <section className="container-page py-8">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-black md:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-white/60">{description}</p>
        </div>
        <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Ver todas
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>
    </section>
  );
}
