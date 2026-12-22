"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { reviewSchema, type ReviewFormValues, type ReviewInput } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function ReviewForm({ profileId }: { profileId: string }) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ReviewFormValues, unknown, ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5
    }
  });

  function onSubmit(data: ReviewInput) {
    setSubmitError(null);
    setSuccessMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          profileId,
        }),
      });

      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setSubmitError(result?.error || "No se pudo enviar la review");
        return;
      }

      reset({ rating: 5, title: "", content: "" });
      setSuccessMessage("Review enviada. Quedará pendiente de moderación.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {successMessage ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          {successMessage}
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-secondary">
          {submitError}
        </div>
      ) : null}

      <div>
        <label className="mb-2 block text-sm text-muted">Puntuación</label>
        <Input type="number" min={1} max={5} {...register("rating")} />
        {errors.rating ? <p className="mt-1 text-xs text-secondary">{errors.rating.message}</p> : null}
      </div>

      <div>
        <label className="mb-2 block text-sm text-muted">Título</label>
        <Input placeholder="Resumen breve" {...register("title")} />
        {errors.title ? <p className="mt-1 text-xs text-secondary">{errors.title.message}</p> : null}
      </div>

      <div>
        <label className="mb-2 block text-sm text-muted">Comentario</label>
        <Textarea placeholder="Cuenta tu experiencia de forma respetuosa" {...register("content")} />
        {errors.content ? <p className="mt-1 text-xs text-secondary">{errors.content.message}</p> : null}
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Enviar review"}
      </Button>
    </form>
  );
}
