import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HomePageSections } from "@/lib/profiles/types";
import { slugify } from "@/lib/utils";

export function NeighborhoodExplorer({ zones }: { zones: HomePageSections["byNeighborhood"] }) {
  return (
  <section className="container-page py-8">
    <div className="mb-5">
      <h2 className="text-2xl font-black md:text-3xl">Explorar por barrios</h2>
      <p className="mt-1 text-sm text-white/60">
        Enlaces internos para navegar por zonas con más actividad.
      </p>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      {zones.map((zone) => (
        <div key={`${zone.city}-${zone.neighborhood}`} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">
                {zone.neighborhood}, {zone.city}
              </h3>
              <p className="mt-1 text-sm text-white/60">{zone.profiles.length} perfiles destacados para explorar</p>
            </div>
            <Button asChild variant="outline">
              <Link href={`/zonas/${slugify(zone.city)}/${slugify(zone.neighborhood)}`}>Ver zona</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {zone.profiles.map((profile) => (
              <Link
                key={profile.id}
                href={`/perfil/${profile.slug}`}
                className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4 hover:bg-white/[0.04]"
              >
                <p className="font-semibold">
                  {profile.displayName}, {profile.age}
                </p>
                <p className="mt-1 text-sm text-white/60">{profile.category}</p>
                <p className="mt-2 text-sm text-white/72">{profile.title}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
  );
}
