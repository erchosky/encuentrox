import type { Metadata } from "next";
import { ModerationSection } from "@/components/admin/moderation-card";
import { ModerationLogList, ReportQueue, ReviewQueue } from "@/components/admin/queues";
import { Card } from "@/components/ui/card";
import { getAdminDashboardData } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Moderación | EncuentroX",
  robots: { index: false },
};

export default async function AdminPage() {
  await requireAdmin("/admin");
  const data = await getAdminDashboardData();

  const stats = [
    { label: "Pendientes", value: data.stats.pending },
    { label: "Aprobados", value: data.stats.approved },
    { label: "Reviews por revisar", value: data.stats.pendingReviews },
    { label: "Reportes abiertos", value: data.stats.openReports },
    { label: "Destacados activos", value: data.stats.featured },
  ];

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <p className="text-sm text-muted">Panel admin</p>
        <h1 className="mt-1 text-3xl font-black md:text-5xl">Moderación</h1>
        <p className="mt-3 text-muted">
          Acceso restringido a administradores. El permiso se comprueba en el proxy, en el servidor y en cada acción.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-1 text-3xl font-black">{stat.value}</p>
          </Card>
        ))}
      </div>

      <ModerationSection
        title="Perfiles pendientes"
        emptyMessage="No hay perfiles pendientes en este momento."
        profiles={data.pendingProfiles}
        total={data.stats.pending}
        variant="pending"
      />
      <ModerationSection
        title="Perfiles aprobados"
        emptyMessage="No hay perfiles aprobados en este momento."
        profiles={data.approvedProfiles}
        total={data.stats.approved}
        variant="approved"
      />
      {data.suspendedProfiles.length > 0 ? (
        <ModerationSection
          title="Perfiles suspendidos"
          emptyMessage=""
          profiles={data.suspendedProfiles}
          variant="suspended"
        />
      ) : null}

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <ReviewQueue reviews={data.reviewQueue} />
        <ReportQueue reports={data.reports} />
      </section>

      <section className="mt-8">
        <ModerationLogList logs={data.moderationLogs} />
      </section>
    </div>
  );
}
