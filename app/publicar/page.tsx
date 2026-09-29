import { requireAdvertiserOrAdmin } from "@/lib/auth/guards";
import { PublishForm } from "@/components/publish/publish-form";

export default async function PublishPage() {
  await requireAdvertiserOrAdmin("/publicar");

  return (
    <div className="container-page py-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm text-muted">Nuevo anuncio</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">
          Publicar perfil
        </h1>
        <p className="mt-3 text-muted">
          Completa el formulario multi-step. El anuncio quedará pendiente de moderación antes de mostrarse públicamente.
        </p>
      </div>

      <PublishForm />
    </div>
  );
}
