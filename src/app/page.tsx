import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime } from "@/lib/datetime";
import { HomeHero } from "@/components/home-hero";
import { Badge } from "@/components/ui/badge";
import { FocalImage } from "@/components/focal-image";
import { venueLabel } from "@/lib/tournament-venue";
import { getPageContent } from "@/lib/page-content";
import { homeContentSchema, defaultHomeContent } from "@/lib/validation/page-content";
import { formatDateRange } from "@/lib/datetime";

export default async function Home() {
  const [nextTournament, nextTrip, homeContent] = await Promise.all([
    prisma.tournament.findFirst({
      where: { status: "PUBLISHED", dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" },
      include: { posterMedia: true, venue: true },
    }),
    prisma.trip.findFirst({
      where: { status: "PUBLISHED", dateEnd: { gte: new Date() } },
      orderBy: { dateStart: "asc" },
      include: { posterMedia: true },
    }),
    getPageContent("HOME", homeContentSchema, defaultHomeContent),
  ]);
  const heroMedia = homeContent.heroMediaId
    ? await prisma.media.findUnique({ where: { id: homeContent.heroMediaId } })
    : null;

  return (
    <div className="flex flex-col">
      <HomeHero
        eyebrow={homeContent.heroEyebrow}
        title={homeContent.heroTitle}
        subtitle={homeContent.heroSubtitle}
        media={heroMedia}
      />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-14">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          Prossimi eventi in evidenza
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FeaturedTile
            href={nextTournament ? `/tornei/${nextTournament.id}` : "/tornei"}
            eyebrow="Torneo"
            title={nextTournament?.title ?? "Nessun torneo in programma"}
            subtitle={
              nextTournament
                ? formatTournamentDateTime(nextTournament.dateTime)
                : "Torna presto per il prossimo appuntamento."
            }
            location={nextTournament ? venueLabel[nextTournament.venue.area] : undefined}
            poster={nextTournament?.posterMedia ?? null}
          />
          <FeaturedTile
            href={nextTrip ? `/vacanze/${nextTrip.id}` : "/vacanze"}
            eyebrow="Vacanza"
            title={nextTrip?.title ?? "Il prossimo viaggio è in arrivo"}
            subtitle={
              nextTrip
                ? formatDateRange(nextTrip.dateStart, nextTrip.dateEnd)
                : "Presto il catalogo delle nostre vacanze con burraco."
            }
            location={nextTrip?.location}
            poster={nextTrip?.posterMedia ?? null}
          />
        </div>
      </section>
    </div>
  );
}

function FeaturedTile({
  href,
  eyebrow,
  title,
  subtitle,
  location,
  poster,
}: {
  href: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  location?: string;
  poster: { url: string; focalX: number; focalY: number } | null;
}) {
  return (
    <Link
      href={href}
      className="group relative flex aspect-4/3 flex-col justify-end overflow-hidden rounded-2xl border border-border bg-brand-navy-deep"
    >
      {poster && (
        <FocalImage
          media={poster}
          alt={title}
          sizes="(min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-300 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy-deep/40 to-transparent" />
      <div className="relative flex flex-col gap-1 p-5">
        <span className="w-fit rounded-full bg-brand-gold/90 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-navy-deep">
          {eyebrow}
        </span>
        <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-brand-cream">
          {title}
        </p>
        <p className="text-sm text-brand-cream/75">{subtitle}</p>
        {location && (
          <Badge
            variant="outline"
            className="mt-1 w-fit border-brand-cream/30 text-brand-cream/80"
          >
            {location}
          </Badge>
        )}
      </div>
    </Link>
  );
}
