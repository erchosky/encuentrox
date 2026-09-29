import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="container-page grid gap-6 md:grid-cols-3">
        <div>
          <p className="font-bold">EncuentroX</p>
          <p className="mt-2 text-sm text-muted">
            Marketplace +18 con perfiles visuales, reviews, filtros y moderación.
          </p>
        </div>

        <div className="text-sm text-muted">
          <p className="font-semibold text-white">Legal</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/legal/terminos">Términos</Link>
            <Link href="/legal/privacidad">Privacidad</Link>
            <Link href="/legal/contenido-adulto">Contenido adulto</Link>
          </div>
        </div>

        <div className="text-sm text-muted">
          <p className="font-semibold text-white">Seguridad</p>
          <p className="mt-3">
            No se muestran direcciones exactas. Todos los perfiles nuevos quedan pendientes de moderación.
          </p>
          <p className="mt-3">
            No hay pagos integrados ni flujos de contratación presencial dentro de la plataforma pública.
          </p>
          <p className="mt-3">
            Antes de publicar, revisa las normas de contenido, consentimiento de imágenes y retirada de contenido.
          </p>
        </div>
      </div>
    </footer>
  );
}
