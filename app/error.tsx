"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

type ErrorPageProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function GlobalErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="max-w-lg rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 text-center shadow-premium">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/50">Error</p>
        <h1 className="mt-3 text-3xl font-black md:text-4xl">Algo falló al cargar esta vista</h1>
        <p className="mt-3 text-sm text-white/65 md:text-base">
          Puedes reintentarlo o volver al inicio. Si el problema continúa, inténtalo más tarde.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={() => reset()}>
            Reintentar
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Ir al inicio</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
