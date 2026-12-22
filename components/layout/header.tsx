import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Search } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { getServerAuthSession } from "@/lib/auth/session";

export async function Header() {
  const session = await getServerAuthSession();
  const isLoggedIn = Boolean(session?.user);
  const canAccessDashboard =
    session?.user.role === "ADVERTISER" || session?.user.role === "ADMIN";
  const isAdmin = session?.user.role === "ADMIN";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-black tracking-tight shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary shadow-premium text-white text-lg">
            X
          </span>
          <span className="hidden sm:block">EncuentroX</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/buscar"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted hover:bg-white/[0.05] hover:text-white transition"
          >
            <Search className="h-4 w-4" />
            Buscar
          </Link>
          <Link
            href="/publicar"
            className="rounded-xl px-3 py-2 text-sm text-muted hover:bg-white/[0.05] hover:text-white transition"
          >
            Publicar
          </Link>
          {canAccessDashboard ? (
            <Link
              href="/dashboard"
              className="rounded-xl px-3 py-2 text-sm text-muted hover:bg-white/[0.05] hover:text-white transition"
            >
              Mi panel
            </Link>
          ) : null}
          {isAdmin ? (
            <Link
              href="/admin"
              className="rounded-xl px-3 py-2 text-sm text-muted hover:bg-white/[0.05] hover:text-white transition"
            >
              Admin
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-border bg-white/[0.03] px-3 py-1.5 text-xs text-muted sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
            Solo +18
          </div>
          {!isLoggedIn ? (
            <>
              <Button asChild size="sm" variant="ghost" className="text-muted hover:text-white">
                <Link href="/login">Entrar</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/publicar">Publicar anuncio</Link>
              </Button>
            </>
          ) : (
            <>
              {canAccessDashboard ? (
                <Button asChild size="sm">
                  <Link href="/dashboard">Mi panel</Link>
                </Button>
              ) : null}
              {isAdmin ? (
                <Button asChild size="sm" variant="outline">
                  <Link href="/admin">Admin</Link>
                </Button>
              ) : null}
              <LogoutButton />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
