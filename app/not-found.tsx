import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="max-w-lg rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 text-center shadow-premium">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/50">404</p>
        <h1 className="mt-3 text-3xl font-black md:text-4xl">No encontramos esta página</h1>
        <p className="mt-3 text-sm text-white/65 md:text-base">
          El contenido puede haber sido retirado, no estar aprobado todavía o la URL no ser válida.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/buscar">Ir a buscar</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Volver al inicio</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
