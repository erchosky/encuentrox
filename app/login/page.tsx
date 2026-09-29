import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { Card } from "@/components/ui/card";
import { getServerAuthSession } from "@/lib/auth/session";

export default async function LoginPage() {
  const session = await getServerAuthSession();

  if (session?.user) {
    redirect(session.user.role === "USER" ? "/" : "/dashboard");
  }

  return (
    <div className="container-page py-12">
      <Card className="mx-auto max-w-md p-6 md:p-8">
        <p className="text-sm text-muted">Acceso</p>
        <h1 className="mt-1 text-3xl font-black">Iniciar sesión</h1>
        <p className="mt-3 text-sm text-muted">
          Accede para gestionar tus perfiles o entrar al panel de administración.
        </p>

        <div className="mt-6">
          <LoginForm />
        </div>
      </Card>
    </div>
  );
}
