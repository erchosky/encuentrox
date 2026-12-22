"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Solo se permite volver a rutas internas (evita redirecciones abiertas a otros dominios). */
function safeCallbackUrl(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    setError(null);

    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        if (result.error.includes("RATE_LIMIT")) {
          const seconds = Number(result.error.split(":")[1] || "0");
          setError(
            Number.isFinite(seconds) && seconds > 0
              ? `Demasiados intentos. Espera ${seconds} segundos antes de volver a intentarlo.`
              : "Demasiados intentos. Espera un momento antes de volver a intentarlo."
          );
          return;
        }

        setError("Email o contraseña incorrectos");
        return;
      }

      router.push(result?.url || callbackUrl);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm text-muted">Email</label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm text-muted">Contraseña</label>
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="********" required />
      </div>

      {error ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-secondary">
          {error}
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Entrando..." : "Entrar"}
      </Button>

      <p className="text-sm text-muted">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-secondary">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
