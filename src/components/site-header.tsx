import Link from "next/link";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime, formatDateRange } from "@/lib/datetime";
import { FocalImage } from "@/components/focal-image";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/mobile-nav";
import { BrandMark } from "@/components/brand-mark";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export async function SiteHeader() {
  const [session, upcomingTournaments, upcomingTrips] = await Promise.all([
    auth(),
    prisma.tournament.findMany({
      where: { status: "PUBLISHED", dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" },
      take: 2,
      select: {
        id: true,
        title: true,
        dateTime: true,
        posterMedia: { select: { url: true, focalX: true, focalY: true } },
      },
    }),
    prisma.trip.findMany({
      where: { status: "PUBLISHED", dateEnd: { gte: new Date() } },
      orderBy: { dateStart: "asc" },
      take: 2,
      select: {
        id: true,
        title: true,
        dateStart: true,
        dateEnd: true,
        posterMedia: { select: { url: true, focalX: true, focalY: true } },
      },
    }),
  ]);
  const user = session?.user;

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  const navLinkClass =
    "text-sm text-brand-cream/85 transition-colors hover:text-brand-gold";

  return (
    <header className="dark sticky top-0 z-40 border-b border-brand-navy-deep/60 bg-brand-navy">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={38} />
          <span className="hidden font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-brand-cream sm:inline">
            PlayTravel
          </span>
        </Link>

        <NavigationMenu
          viewport={false}
          className="hidden max-w-none flex-none sm:flex"
        >
          <NavigationMenuList className="gap-1">
            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream data-open:bg-brand-cream/10 data-open:text-brand-cream">
                Tornei
              </NavigationMenuTrigger>
              <NavigationMenuContent className="border border-brand-navy-deep/60 bg-brand-navy text-brand-cream">
                <div className="grid w-[min(90vw,32rem)] gap-3 p-3 sm:grid-cols-2">
                  {upcomingTournaments.length > 0 ? (
                    upcomingTournaments.map((t) => (
                      <NavigationMenuLink key={t.id} asChild>
                        <Link
                          href={`/tornei/${t.id}`}
                          className="flex flex-col gap-2 rounded-lg p-2 hover:bg-brand-cream/10 focus:bg-brand-cream/10"
                        >
                          <div className="relative aspect-4/3 w-full overflow-hidden rounded-md bg-brand-navy-deep">
                            {t.posterMedia ? (
                              <FocalImage
                                media={t.posterMedia}
                                alt={`Locandina ${t.title}`}
                                sizes="220px"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center p-2 text-center text-xs text-brand-cream/60">
                                {t.title}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="line-clamp-1 text-sm font-medium text-brand-cream">
                              {t.title}
                            </p>
                            <p className="text-xs text-brand-cream/60">
                              {formatTournamentDateTime(t.dateTime)}
                            </p>
                          </div>
                        </Link>
                      </NavigationMenuLink>
                    ))
                  ) : (
                    <p className="col-span-2 px-2 py-4 text-sm text-brand-cream/60">
                      Nessun torneo in programma al momento.
                    </p>
                  )}
                  <NavigationMenuLink asChild className="sm:col-span-2">
                    <Link
                      href="/tornei"
                      className="flex items-center justify-between rounded-lg border border-brand-gold/30 p-2.5 text-sm font-medium text-brand-gold hover:bg-brand-gold/10"
                    >
                      Vedi tutti i tornei
                    </Link>
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream data-open:bg-brand-cream/10 data-open:text-brand-cream">
                Vacanze
              </NavigationMenuTrigger>
              <NavigationMenuContent className="border border-brand-navy-deep/60 bg-brand-navy text-brand-cream">
                <div className="grid w-[min(90vw,32rem)] gap-3 p-3 sm:grid-cols-2">
                  {upcomingTrips.length > 0 ? (
                    upcomingTrips.map((t) => (
                      <NavigationMenuLink key={t.id} asChild>
                        <Link
                          href={`/vacanze/${t.id}`}
                          className="flex flex-col gap-2 rounded-lg p-2 hover:bg-brand-cream/10 focus:bg-brand-cream/10"
                        >
                          <div className="relative aspect-4/3 w-full overflow-hidden rounded-md bg-brand-navy-deep">
                            {t.posterMedia ? (
                              <FocalImage
                                media={t.posterMedia}
                                alt={`Locandina ${t.title}`}
                                sizes="220px"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center p-2 text-center text-xs text-brand-cream/60">
                                {t.title}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="line-clamp-1 text-sm font-medium text-brand-cream">
                              {t.title}
                            </p>
                            <p className="text-xs text-brand-cream/60">
                              {formatDateRange(t.dateStart, t.dateEnd)}
                            </p>
                          </div>
                        </Link>
                      </NavigationMenuLink>
                    ))
                  ) : (
                    <p className="col-span-2 px-2 py-4 text-sm text-brand-cream/60">
                      Nessun viaggio in programma al momento.
                    </p>
                  )}
                  <NavigationMenuLink asChild className="sm:col-span-2">
                    <Link
                      href="/vacanze"
                      className="flex items-center justify-between rounded-lg border border-brand-gold/30 p-2.5 text-sm font-medium text-brand-gold hover:bg-brand-gold/10"
                    >
                      Vedi tutti i viaggi
                    </Link>
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild className={navLinkClass}>
                <Link href="/chi-siamo">Chi siamo</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild className={navLinkClass}>
                <Link href="/galleria">Galleria</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild className={navLinkClass}>
                <Link href="/contatti">Contatti</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className="text-sm font-medium text-brand-gold hover:text-brand-gold/80"
              >
                <Link href="/unisciti-a-noi">Unisciti a noi</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div className="hidden items-center gap-4 sm:flex">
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
        </div>

        <MobileNav
          isAuthenticated={!!user}
          isAdmin={user?.role === "ADMIN"}
          signOutAction={signOutAction}
        />
      </div>
    </header>
  );
}
