import { notFound } from "next/navigation";
import { PublishForm } from "@/components/publish/publish-form";
import { requireAdvertiserOrAdmin } from "@/lib/auth/guards";
import { getEditableProfileForOwner } from "@/lib/profiles/write";
import type { PublishProfileFormValues } from "@/lib/validations";

type EditPublishPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPublishPage({ params }: EditPublishPageProps) {
  const session = await requireAdvertiserOrAdmin("/publicar");
  const { id } = await params;
  const profile = await getEditableProfileForOwner(id, session.user.id);

  if (!profile) {
    notFound();
  }

  return (
    <div className="container-page py-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm text-muted">Editar anuncio</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">Actualizar perfil</h1>
        <p className="mt-3 text-muted">
          Puedes corregir perfiles en borrador, pendientes o rechazados. El perfil quedará en revisión.
        </p>
      </div>

      <PublishForm
        profileId={profile.id}
        submitLabel="Guardar y reenviar"
        initialData={{
          displayName: profile.displayName,
          age: profile.age,
          title: profile.title,
          city: profile.location.city,
          zone: profile.location.zone,
          category: profile.category.name as PublishProfileFormValues["category"],
          description: profile.description,
          whatsapp: profile.contactWhatsapp ?? "",
          phone: profile.contactPhone ?? "",
          contactEmail: profile.contactEmail ?? "",
          images: profile.images.map((image) => ({
            url: image.url,
            storagePath: image.storagePath ?? undefined,
            isPrimary: image.isPrimary,
            order: image.order,
          })),
        }}
        moderationHint={profile.moderationLogs[0]?.reason || null}
      />
    </div>
  );
}
