import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { slugify } from "@/lib/utils";
import { getZonesIndexData } from "@/lib/profiles/catalog";

export const metadata: Metadata = {
  title: "Zonas | EncuentroX",
  description: "Explora perfiles aprobados por ciudad y barrio.",
};

export default async function ZonesPage() {
  const zones = await getZonesIndexData();

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Navegación por zonas</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">Ciudades y barrios</h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {zones.map((zone) => (
          <Card key={zone.city} className="p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">{zone.city}</h2>
                <p className="mt-1 text-sm text-white/60">{zone.count} perfiles aprobados</p>
              </div>
              <Link href={`/zonas/${slugify(zone.city)}`} className="text-sm font-semibold text-primary">
                Ver ciudad
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {zone.neighborhoods.map((item) => (
                <Link
                  key={`${item.city}-${item.neighborhood}`}
                  href={`/zonas/${slugify(item.city)}/${slugify(item.neighborhood)}`}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm hover:bg-white/[0.07]"
                >
                  {item.neighborhood}
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
