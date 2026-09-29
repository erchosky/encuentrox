import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import prisma from "@/lib/db/prisma";

/**
 * Sesión del servidor con el rol leído de la base de datos, no del JWT: si un
 * administrador degrada a un usuario, el cambio se aplica en la siguiente petición.
 * Si no se puede comprobar el usuario, falla cerrado (sin sesión).
 */
export async function getServerAuthSession() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return session;
  }

  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!currentUser) {
      return null;
    }

    session.user.role = currentUser.role;
    return session;
  } catch {
    return null;
  }
}
