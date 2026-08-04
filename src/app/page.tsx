import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime, formatDateRange } from "@/lib/datetime";
import { HomeHero } from "@/components/home-hero";
import { Badge } from "@/components/ui/badge";
import { FocalImage } from "@/components/focal-image";
import { venueLabel } from "@/lib/tournament-venue";
import { getPageContent } from "@/lib/page-content";
import { homeContentSchema, defaultHomeContent } from "@/lib/validation/page-content";

type FeaturedEvent = {
  key: string;
  href: string;
  eyebrow: "Torneo" | "Vacanza";
  title: string;
  subtitle: string;
  location?: string;
  poster: { url: string; focalX: number; focalY: number } | null;
  date: Date;
};

export default async function Home() {
  const [tournaments, trips, homeContent] = await Promise.all([
    prisma.tournament.findMany({
      where: { status: "PUBLISHED", dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" },
      take: 5,
      include: { posterMedia: true, venue: true },
    }),
    prisma.trip.findMany({
      where: { status: "PUBLISHED", dateEnd: { gte: new Date() } },
      orderBy: { dateStart: "asc" },
      take: 5,
      include: { posterMedia: true },
    }),
    getPageContent("HOME", homeContentSchema, defaultHomeContent),
  ]);
  const heroMedia = homeContent.heroMediaId
    ? await prisma.media.findUnique({ where: { id: homeContent.heroMediaId } })
    : null;

  const events: FeaturedEvent[] = [
    ...tournaments.map((t): FeaturedEvent => ({
      key: `tournament-${t.id}`,
      href: `/tornei/${t.id}`,
      eyebrow: "Torneo",
      title: t.title,
      subtitle: formatTournamentDateTime(t.dateTime),
      location: venueLabel[t.venue.area],
      poster: t.posterMedia,
      date: t.dateTime,
    })),
    ...trips.map((t): FeaturedEvent => ({
      key: `trip-${t.id}`,
      href: `/vacanze/${t.id}`,
      eyebrow: "Vacanza",
      title: t.title,
      subtitle: formatDateRange(t.dateStart, t.dateEnd),
      location: t.location,
      poster: t.posterMedia,
      date: t.dateStart,
    })),
  ]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 8);

  return (
    <div className="flex flex-col">
      <HomeHero
        eyebrow={homeContent.heroEyebrow}
        title={homeContent.heroTitle}
        subtitle={homeContent.heroSubtitle}
        media={heroMedia}
      />

      <section className="flex w-full flex-col gap-6 py-14">
        <h2 className="mx-auto w-full max-w-5xl px-4 font-[family-name:var(--font-display)] text-2xl font-semibold">
          Prossimi eventi in evidenza
        </h2>

        {events.length === 0 ? (
          <p className="mx-auto w-full max-w-5xl px-4 text-sm text-muted-foreground">
            Nessun evento in programma al momento.
          </p>
        ) : (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-auto sm:w-full sm:max-w-5xl">
            {events.map(({ key, ...event }) => (
              <FeaturedTile key={key} {...event} />
            ))}
          </div>
        )}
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
}: FeaturedEvent) {
  return (
    <Link
      href={href}
      className="group relative flex aspect-4/3 w-[78vw] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl border border-border bg-brand-navy-deep sm:w-[calc((100%-2rem)/2.4)]"
    >
      {poster && (
        <FocalImage
          media={poster}
          alt={title}
          sizes="(min-width: 640px) 40vw, 78vw"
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
