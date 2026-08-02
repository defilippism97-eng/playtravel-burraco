import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/mobile-nav";

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="border-b bg-background sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="truncate font-semibold tracking-tight">
          Playtravel Burraco
        </Link>

        <nav className="hidden items-center gap-2 sm:flex">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">Tornei</Link>
          </Button>
          {user && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/account/rubrica">La mia rubrica</Link>
            </Button>
          )}
          {user?.role === "ADMIN" && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin">Amministrazione</Link>
            </Button>
          )}
          {user ? (
            <form action={signOutAction}>
              <Button type="submit" variant="outline" size="sm">
                Esci
              </Button>
            </form>
          ) : (
            <Button asChild size="sm">
              <Link href="/login">Accedi</Link>
            </Button>
          )}
        </nav>

        <MobileNav
          isAuthenticated={!!user}
          isAdmin={user?.role === "ADMIN"}
          signOutAction={signOutAction}
        />
      </div>
    </header>
  );
}
