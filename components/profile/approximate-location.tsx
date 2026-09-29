import { Card } from "@/components/ui/card";

/** Referencia visual de la zona: nunca se muestra la dirección exacta. */
export function ApproximateLocation({ city, neighborhood }: { city: string; neighborhood: string }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className="text-lg font-bold">Zona aproximada</h2>
        <p className="mt-1 text-sm text-white/55">No se publica la dirección exacta.</p>
      </div>
      <div className="relative h-64 overflow-hidden bg-[linear-gradient(145deg,rgba(225,29,72,0.18),rgba(15,23,42,0.92))]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[2.5rem_2.5rem]" />
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className="rounded-[1.75rem] border border-white/10 bg-black/25 px-6 py-5 backdrop-blur-sm">
            <p className="font-semibold">
              {neighborhood}, {city}
            </p>
            <p className="mt-2 text-sm text-white/60">
              Punto de referencia visual. La ubicación exacta se comparte solo fuera de la parte pública.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
