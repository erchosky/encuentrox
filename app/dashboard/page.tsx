import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Eye, Mail, MessageCircle, MessageSquareReply, Phone, Plus } from "lucide-react";
import { OwnerProfileCard } from "@/components/dashboard/owner-profile-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdvertiserOrAdmin } from "@/lib/auth/guards";
import { buildRecommendations, getOwnerDashboardData } from "@/lib/dashboard/queries";

export const metadata: Metadata = {
  title: "Mis perfiles | EncuentroX",
  robots: { index: false },
};

export default async function DashboardPage() {
  const session = await requireAdvertiserOrAdmin("/dashboard");
  const { profiles, pendingRepliesByProfile, stats } = await getOwnerDashboardData(session.user.id);
  const recommendations = buildRecommendations(profiles, pendingRepliesByProfile);

  const statCards = [
    { icon: Eye, label: "Visitas", value: stats.views },
    { icon: MessageCircle, label: "Clicks WhatsApp", value: stats.whatsapp },
    { icon: Phone, label: "Clicks llamada", value: stats.phone },
    { icon: Mail, label: "Clicks email", value: stats.email },
    { icon: MessageSquareReply, label: "Respuestas pendientes", value: stats.pendingReplies },
    { icon: Clock, label: "Pendientes de moderación", value: stats.pendingModeration },
  ];

  return (
    <div className="container-page py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm text-muted">Panel de anunciante</p>
          <h1 className="mt-1 text-3xl font-black md:text-5xl">Mis perfiles</h1>
        </div>
        <Button asChild>
          <Link href="/publicar">
            <Plus className="mr-2 h-5 w-5" />
            Crear perfil
          </Link>
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="p-5">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Icon />
            </div>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-black">{value.toLocaleString("es-ES")}</p>
          </Card>
        ))}
      </div>

      {recommendations.length > 0 ? (
        <Card className="mt-8 p-5">
          <h2 className="text-xl font-bold">Recomendaciones</h2>
          <div className="mt-4 space-y-2 text-sm text-white/72">
            {recommendations.map((recommendation) => (
              <p key={recommendation} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                {recommendation}
              </p>
            ))}
          </div>
        </Card>
      ) : null}

      <section className="mt-8 grid gap-5">
        {profiles.length === 0 ? (
          <Card className="p-6">
            <h2 className="text-xl font-bold">Sin perfiles todavía</h2>
            <p className="mt-2 text-muted">Tu cuenta aún no tiene perfiles creados.</p>
          </Card>
        ) : (
          profiles.map((profile) => (
            <OwnerProfileCard
              key={profile.id}
              profile={profile}
              pendingReplies={pendingRepliesByProfile[profile.id] ?? 0}
            />
          ))
        )}
      </section>
    </div>
  );
}
