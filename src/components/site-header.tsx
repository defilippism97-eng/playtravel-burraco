import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/mobile-nav";
import { BrandMark } from "@/components/brand-mark";

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  const navLinkClass =
    "text-sm text-brand-cream/85 transition-colors hover:text-brand-gold";

  return (
    <header className="sticky top-0 z-40 border-b border-brand-navy-deep/60 bg-brand-navy">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={38} />
          <span className="hidden font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-brand-cream sm:inline">
            PlayTravel Burraco
          </span>
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          <Link href="/" className={navLinkClass}>
            Tornei
          </Link>
          {user && (
            <Link href="/account/rubrica" className={navLinkClass}>
              La mia rubrica
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/admin" className={navLinkClass}>
              Amministrazione
            </Link>
          )}
          {user ? (
            <form action={signOutAction}>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="border-brand-cream/30 bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream"
              >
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
