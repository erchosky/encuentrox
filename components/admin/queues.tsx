import { moderateReviewAction, resolveReportAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AdminDashboardData } from "@/lib/admin/queries";
import { moderationActionLabel } from "@/lib/admin/labels";

function QueueCard({ title, empty, children }: { title: string; empty: string | null; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-3 text-sm text-muted">
        {empty ? <p className="rounded-2xl bg-white/[0.04] p-4">{empty}</p> : children}
      </div>
    </Card>
  );
}

export function ReviewQueue({ reviews }: { reviews: AdminDashboardData["reviewQueue"] }) {
  return (
    <QueueCard title="Reviews por moderar" empty={reviews.length === 0 ? "No hay reseñas pendientes." : null}>
      {reviews.map((review) => (
        <div key={review.id} className="rounded-2xl bg-white/[0.04] p-4">
          <p>
            <span className="font-semibold text-white">{review.profile.displayName}</span> · {review.rating}/5 ·{" "}
            {review.title || "Sin título"}
          </p>
          <p className="mt-2 whitespace-pre-line">{review.content}</p>
          <form action={moderateReviewAction} className="mt-3 flex gap-2">
            <input type="hidden" name="reviewId" value={review.id} />
            <Button type="submit" name="action" value="APPROVED" size="sm">
              Aprobar
            </Button>
            <Button type="submit" name="action" value="REJECTED" size="sm" variant="outline">
              Rechazar
            </Button>
          </form>
        </div>
      ))}
    </QueueCard>
  );
}

export function ReportQueue({ reports }: { reports: AdminDashboardData["reports"] }) {
  return (
    <QueueCard title="Reportes" empty={reports.length === 0 ? "No hay reportes abiertos." : null}>
      {reports.map((report) => (
        <div key={report.id} className="rounded-2xl bg-white/[0.04] p-4">
          <p className="font-semibold text-white">
            {report.profile?.displayName || report.review?.title || "Contenido no disponible"}
          </p>
          <p className="mt-1">{report.reason}</p>
          <p className="mt-2 whitespace-pre-line">{report.details || "Sin detalles adicionales."}</p>
          <form action={resolveReportAction} className="mt-3 flex gap-2">
            <input type="hidden" name="reportId" value={report.id} />
            <Button type="submit" name="action" value="RESOLVED" size="sm">
              Resolver
            </Button>
            <Button type="submit" name="action" value="DISMISSED" size="sm" variant="outline">
              Descartar
            </Button>
          </form>
        </div>
      ))}
    </QueueCard>
  );
}

export function ModerationLogList({ logs }: { logs: AdminDashboardData["moderationLogs"] }) {
  return (
    <QueueCard title="Registro de moderación" empty={logs.length === 0 ? "Sin actividad de moderación todavía." : null}>
      {logs.map((log) => (
        <div key={log.id} className="rounded-2xl bg-white/[0.04] p-4">
          <p className="font-semibold text-white">
            {log.profile?.displayName || log.review?.title || log.report?.reason || "Moderación"} ·{" "}
            {moderationActionLabel(log.action)}
          </p>
          <p className="mt-1">
            {log.admin?.name || log.admin?.email || "Admin"} · {log.createdAt.toLocaleString("es-ES")}
          </p>
          {log.reason ? <p className="mt-2">{log.reason}</p> : null}
        </div>
      ))}
    </QueueCard>
  );
}
