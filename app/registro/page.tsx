import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { Card } from "@/components/ui/card";
import { getServerAuthSession } from "@/lib/auth/session";

export default async function RegisterPage() {
  const session = await getServerAuthSession();

  if (session?.user) {
    redirect(session.user.role === "USER" ? "/" : "/dashboard");
  }

  return (
    <div className="container-page py-12">
      <Card className="mx-auto max-w-md p-6 md:p-8">
        <p className="text-sm text-muted">Registro</p>
        <h1 className="mt-1 text-3xl font-black">Crear cuenta</h1>
        <p className="mt-3 text-sm text-muted">
          Crea una cuenta de usuario o anunciante. Los permisos se aplican también en servidor.
        </p>

        <div className="mt-6">
          <RegisterForm />
        </div>
      </Card>
    </div>
  );
}
