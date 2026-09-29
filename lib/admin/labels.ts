const ACTION_LABELS: Record<string, string> = {
  APPROVED: "Aprobado",
  REJECTED: "Rechazado",
  SUSPENDED: "Suspendido",
  APPROVED_REVIEW: "Review aprobada",
  REJECTED_REVIEW: "Review rechazada",
  RESOLVED_REPORT: "Reporte resuelto",
  DISMISSED_REPORT: "Reporte descartado",
  FEATURED_ON: "Destacado activado",
  FEATURED_OFF: "Destacado desactivado",
};

/** Etiqueta legible de una acción del registro de moderación. */
export function moderationActionLabel(action: string) {
  return ACTION_LABELS[action] ?? action;
}
