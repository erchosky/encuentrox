"use client";

import { FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const REPORT_REASONS = [
  "Información engañosa",
  "Contenido inadecuado",
  "Suplantación o fraude",
  "Abuso o acoso",
  "Otro motivo",
];

export function ReportForm({
  profileId,
  reviewId,
  buttonLabel,
}: {
  profileId?: string;
  reviewId?: string;
  buttonLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const reason = String(formData.get("reason") || "");
    const details = String(formData.get("details") || "");
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId,
          reviewId,
          reason,
          details,
        }),
      });

      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(result?.error || "No se pudo enviar el reporte");
        return;
      }

      setSuccess("Reporte enviado");
      setOpen(false);
    });
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="ghost" size="sm" className="text-muted hover:text-white" onClick={() => setOpen((value) => !value)}>
        {buttonLabel}
      </Button>
      {open ? (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-border bg-white/[0.03] p-4">
          <select name="reason" defaultValue="" className="h-10 w-full rounded-xl border border-border bg-white/[0.04] px-3 text-sm text-white">
            <option value="" disabled>
              Motivo del reporte
            </option>
            {REPORT_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
          <Textarea
            name="details"
            placeholder="Descripción opcional"
            className="min-h-24"
          />
          {error ? <p className="text-sm text-secondary">{error}</p> : null}
          {success ? <p className="text-sm text-emerald-300">{success}</p> : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Enviando..." : "Enviar reporte"}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : null}
      {success && !open ? <p className="text-sm text-emerald-300">{success}</p> : null}
    </div>
  );
}
