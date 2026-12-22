"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      role: String(formData.get("role") || "USER"),
    };

    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(result?.error || "No se pudo crear la cuenta");
        return;
      }

      const callbackUrl = payload.role === "ADVERTISER" ? "/dashboard" : "/";
      const signInResult = await signIn("credentials", {
        email: payload.email,
        password: payload.password,
        redirect: false,
        callbackUrl,
      });

      if (signInResult?.error) {
        setError("La cuenta se creó, pero no se pudo iniciar sesión automáticamente");
        return;
      }

      router.push(signInResult?.url || callbackUrl);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm text-muted">Nombre</label>
        <Input id="name" name="name" autoComplete="name" placeholder="Tu nombre" required />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm text-muted">Email</label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm text-muted">Contraseña</label>
        <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="Mínimo 8 caracteres" required />
      </div>

      <div>
        <label htmlFor="role" className="mb-2 block text-sm text-muted">Tipo de cuenta</label>
        <select
          id="role"
          name="role"
          defaultValue="ADVERTISER"
          className="h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm text-white"
        >
          <option value="ADVERTISER">Anunciante</option>
          <option value="USER">Usuario</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-secondary">
          {error}
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creando cuenta..." : "Crear cuenta"}
      </Button>

      <p className="text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-secondary">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
