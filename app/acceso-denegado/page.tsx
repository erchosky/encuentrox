import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AccessDeniedPage() {
  return (
    <div className="container-page py-12">
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/15 text-secondary">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <p className="mt-6 text-sm text-muted">Permisos insuficientes</p>
        <h1 className="mt-1 text-3xl font-black">Acceso denegado</h1>
        <p className="mt-3 text-muted">
          Tu cuenta no tiene permisos para acceder a esta sección.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">Volver al inicio</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Cambiar de cuenta</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
