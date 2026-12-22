"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { type FieldErrors, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PROFILE_CATEGORY_OPTIONS } from "@/lib/profiles/constants";
import { publishProfileSchema, type PublishProfileFormValues, type PublishProfileInput } from "@/lib/validations";
import { describedBy, Field } from "./field";
import { ImageManager } from "./image-manager";
import { ProfilePreview } from "./profile-preview";
import { firstStepWithError, LAST_STEP, PUBLISH_STEPS } from "./steps";
import { useProfileImages } from "./use-profile-images";

type PublishFormProps = {
  /** Datos del perfil al editar. La declaración +18 se vuelve a pedir en cada envío. */
  initialData?: Omit<PublishProfileFormValues, "acceptAdultPolicy">;
  profileId?: string;
  submitLabel?: string;
  moderationHint?: string | null;
};

const EMPTY_VALUES = {
  displayName: "",
  age: "",
  title: "",
  city: "",
  zone: "",
  category: PROFILE_CATEGORY_OPTIONS[0].name,
  description: "",
  whatsapp: "",
  phone: "",
  contactEmail: "",
  images: [],
} satisfies Omit<PublishProfileFormValues, "acceptAdultPolicy">;

export function PublishForm({
  initialData,
  profileId,
  submitLabel = "Enviar a moderación",
  moderationHint,
}: PublishFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const imageState = useProfileImages(initialData?.images);

  const {
    control,
    register,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PublishProfileFormValues, unknown, PublishProfileInput>({
    resolver: zodResolver(publishProfileSchema),
    defaultValues: { ...EMPTY_VALUES, ...initialData },
  });

  const { persistedImages } = imageState;
  useEffect(() => {
    setValue("images", persistedImages, { shouldValidate: persistedImages.length > 0 });
  }, [persistedImages, setValue]);

  /** Avanzar exige que el paso actual sea válido; retroceder siempre está permitido. */
  async function goToStep(target: number) {
    if (target > step) {
      const valid = await trigger([...PUBLISH_STEPS[step].fields], { shouldFocus: true });
      if (!valid) {
        return;
      }
    }
    setStep(Math.min(Math.max(target, 0), LAST_STEP));
  }

  function onInvalid(formErrors: FieldErrors<PublishProfileFormValues>) {
    const errorStep = firstStepWithError(Object.keys(formErrors));
    if (errorStep !== null) {
      setStep(errorStep);
    }
  }

  async function onSubmit(data: PublishProfileInput) {
    setSubmitError(null);
    if (imageState.isUploading) {
      setSubmitError("Espera a que terminen de subirse las imágenes.");
      return;
    }

    const response = await fetch(profileId ? `/api/profiles/${profileId}` : "/api/profiles", {
      method: profileId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    const result = (await response?.json().catch(() => null)) as { error?: string } | null;

    if (!response?.ok) {
      setSubmitError(result?.error ?? "No se pudo guardar el perfil. Inténtalo de nuevo.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const fieldError = (name: keyof PublishProfileFormValues) => errors[name]?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      className="rounded-3xl border border-border bg-card p-5 shadow-premium md:p-8"
    >
      <nav aria-label="Pasos del formulario" className="no-scrollbar mb-8 overflow-x-auto">
        <ol className="flex min-w-max gap-2">
          {PUBLISH_STEPS.map((item, index) => (
            <li key={item.label}>
              <button
                type="button"
                onClick={() => void goToStep(index)}
                aria-current={index === step ? "step" : undefined}
                className={`rounded-full px-4 py-2 text-xs font-semibold ${
                  index === step ? "bg-primary text-white" : "bg-white/[0.06] text-muted"
                }`}
              >
                {index + 1}. {item.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {submitError ? (
        <div role="alert" className="mb-6 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-secondary">
          {submitError}
        </div>
      ) : null}

      {moderationHint ? (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Último motivo de moderación: {moderationHint}
        </div>
      ) : null}

      <div className="space-y-5">
        {step === 0 ? (
          <>
            <Field id="displayName" label="Nombre visible" error={fieldError("displayName")}>
              <Input id="displayName" {...register("displayName")} {...describedBy("displayName", fieldError("displayName"))} placeholder="Ej. Alma" />
            </Field>
            <Field id="age" label="Edad" error={fieldError("age")}>
              <Input id="age" type="number" inputMode="numeric" min={18} max={80} {...register("age")} {...describedBy("age", fieldError("age"))} />
            </Field>
            <Field id="title" label="Título del anuncio" error={fieldError("title")}>
              <Input id="title" {...register("title")} {...describedBy("title", fieldError("title"))} placeholder="Ej. Perfil premium en zona centro" />
            </Field>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Field id="city" label="Ciudad" error={fieldError("city")}>
              <Input id="city" {...register("city")} {...describedBy("city", fieldError("city"))} placeholder="Madrid" />
            </Field>
            <Field id="zone" label="Barrio o zona aproximada" error={fieldError("zone")}>
              <Input id="zone" {...register("zone")} {...describedBy("zone", fieldError("zone"))} placeholder="Salamanca" />
            </Field>
            <p className="rounded-2xl border border-border bg-white/[0.04] p-4 text-sm text-muted">
              No publiques la dirección exacta. La plataforma solo muestra una ubicación aproximada.
            </p>
          </>
        ) : null}

        {step === 2 ? (
          <Field id="category" label="Categoría" error={fieldError("category")}>
            <select
              id="category"
              {...register("category")}
              className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm"
            >
              {PROFILE_CATEGORY_OPTIONS.map((category) => (
                <option key={category.slug} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
        ) : null}

        {step === 3 ? (
          <Field id="description" label="Descripción" error={fieldError("description")}>
            <Textarea
              id="description"
              {...register("description")}
              {...describedBy("description", fieldError("description"))}
              placeholder="Describe el perfil de forma profesional, sin contenido explícito ni datos sensibles."
            />
          </Field>
        ) : null}

        {step === 4 ? <ImageManager state={imageState} validationError={errors.images?.message} /> : null}

        {step === 5 ? (
          <>
            <Field id="whatsapp" label="WhatsApp" error={fieldError("whatsapp")}>
              <Input id="whatsapp" type="tel" {...register("whatsapp")} {...describedBy("whatsapp", fieldError("whatsapp"))} placeholder="+34..." />
            </Field>
            <Field id="phone" label="Teléfono" error={fieldError("phone")}>
              <Input id="phone" type="tel" {...register("phone")} {...describedBy("phone", fieldError("phone"))} placeholder="+34..." />
            </Field>
            <Field id="contactEmail" label="Email de contacto" error={fieldError("contactEmail")}>
              <Input
                id="contactEmail"
                type="email"
                {...register("contactEmail")}
                {...describedBy("contactEmail", fieldError("contactEmail"))}
                placeholder="contacto@ejemplo.com"
              />
            </Field>
            <label className="flex items-start gap-3 rounded-2xl border border-border bg-white/[0.04] p-4 text-sm">
              <input type="checkbox" {...register("acceptAdultPolicy")} />
              <span>Declaro que el anuncio es para mayores de 18 años y acepto que lo revise el equipo de moderación.</span>
            </label>
            {errors.acceptAdultPolicy ? (
              <p role="alert" className="text-xs text-secondary">
                {errors.acceptAdultPolicy.message}
              </p>
            ) : null}
          </>
        ) : null}

        {step === LAST_STEP ? <ProfilePreview control={control} imageCount={persistedImages.length} /> : null}
      </div>

      <div className="mt-8 flex justify-between gap-3">
        <Button type="button" variant="outline" disabled={step === 0} onClick={() => void goToStep(step - 1)}>
          Atrás
        </Button>
        {/* Claves distintas: si React reutilizara el botón, al pasar a `submit` enviaría el formulario. */}
        {step < LAST_STEP ? (
          <Button key="next" type="button" onClick={() => void goToStep(step + 1)}>
            Continuar
          </Button>
        ) : (
          <Button key="submit" type="submit" disabled={isSubmitting || imageState.isUploading}>
            {isSubmitting ? "Guardando..." : submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
