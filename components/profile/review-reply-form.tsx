"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReviewReplyForm({
  reviewId,
  initialValue = "",
}: {
  reviewId: string;
  initialValue?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const content = String(formData.get("content") || "");
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const response = await fetch(`/api/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });

      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(result?.error || "No se pudo guardar la respuesta");
        return;
      }

      setSuccess("Respuesta guardada");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3">
      <Textarea
        name="content"
        defaultValue={initialValue}
        placeholder="Responder de forma profesional y breve"
        className="min-h-24"
      />
      {error ? <p className="text-sm text-secondary">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-300">{success}</p> : null}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Guardando..." : initialValue ? "Actualizar respuesta" : "Responder review"}
      </Button>
    </form>
  );
}
