import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTournamentDateTime } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { FocalImage } from "@/components/focal-image";
import { FillBar } from "@/components/fill-bar";
import {
  venueLabel,
  timeSlotLabel,
} from "@/lib/tournament-venue";
import {
  computeTournamentBadge,
  tournamentBadgeLabel,
} from "@/lib/tournament-status";
import { TorneiFilters } from "./tornei-filters";
import { getAppSettings } from "@/lib/user-access";
import type { TournamentVenue, TimeSlot } from "@/generated/prisma/enums";

export const metadata = {
  title: "Tornei",
};

const badgeClass: Record<string, string> = {
  aperte: "bg-brand-green text-brand-cream hover:bg-brand-green",
  "sold-out": "bg-muted-foreground text-background hover:bg-muted-foreground",
  chiuse: "bg-brand-red text-brand-cream hover:bg-brand-red",
};

export default async function TorneiPage({
  searchParams,
}: {
  searchParams: Promise<{ sede?: string; fascia?: string }>;
}) {
  const { sede, fascia } = await searchParams;
  const venueArea = sede as TournamentVenue | undefined;
  const timeSlot = fascia as TimeSlot | undefined;

  const now = new Date();
  const [upcoming, past, settings] = await Promise.all([
    prisma.tournament.findMany({
      where: {
        status: "PUBLISHED",
        dateTime: { gte: now },
        ...(venueArea ? { venue: { area: venueArea } } : {}),
        ...(timeSlot ? { timeSlot } : {}),
      },
      orderBy: { dateTime: "asc" },
      include: {
        posterMedia: true,
        venue: true,
        pairs: true,
      },
    }),
    prisma.tournament.findMany({
      where: {
        status: "PUBLISHED",
        dateTime: { lt: now },
        ...(venueArea ? { venue: { area: venueArea } } : {}),
        ...(timeSlot ? { timeSlot } : {}),
      },
      orderBy: { dateTime: "desc" },
      take: 12,
      include: {
        posterMedia: true,
        venue: true,
        pairs: true,
      },
    }),
    getAppSettings(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
          Tornei di burraco
        </h1>
        <p className="text-muted-foreground">
          Il calendario delle nostre serate: trova il prossimo torneo e
          prenota il tuo tavolo.
        </p>
      </div>

      {settings.showTorneiFilters && <TorneiFilters />}

      <TournamentGrid
        title="Prossimi tornei"
        tournaments={upcoming}
        emptyLabel="Nessun torneo in programma con questi filtri."
      />

      {past.length > 0 && (
        <TournamentGrid title="Tornei passati" tournaments={past} muted />
      )}
    </div>
  );
}

type TournamentCardData = {
  id: string;
  title: string;
  dateTime: Date;
  venue: { area: TournamentVenue };
  timeSlot: TimeSlot;
  registrationOpen: boolean;
  status: string;
  tableCount: number;
  posterMedia: { url: string; focalX: number; focalY: number } | null;
  pairs: unknown[];
};

function TournamentGrid({
  title,
  tournaments,
  emptyLabel,
  muted,
}: {
  title: string;
  tournaments: TournamentCardData[];
  emptyLabel?: string;
  muted?: boolean;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-medium">{title}</h2>
      {tournaments.length === 0 && emptyLabel && (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      )}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {tournaments.map((t) => {
          const badge = computeTournamentBadge({
            registrationOpen: t.registrationOpen,
            status: t.status,
            tableCount: t.tableCount,
            occupiedPairs: t.pairs.length,
          });
          return (
            <Link
              key={t.id}
              href={`/tornei/${t.id}`}
              className={`group flex flex-col gap-2 rounded-lg border p-2 transition-colors hover:bg-muted/50 ${muted ? "opacity-70" : ""}`}
            >
              <div className="relative aspect-3/4 w-full overflow-hidden rounded-md bg-muted">
                {t.posterMedia ? (
                  <FocalImage
                    media={t.posterMedia}
                    alt={`Locandina ${t.title}`}
                    sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                    {t.title}
                  </div>
                )}
                {!muted && (
                  <Badge
                    className={`absolute top-1.5 left-1.5 text-[10px] ${badgeClass[badge]}`}
                  >
                    {tournamentBadgeLabel[badge]}
                  </Badge>
                )}
              </div>
              <div>
                <p className="line-clamp-2 text-sm font-medium">{t.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatTournamentDateTime(t.dateTime)}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px]">
                    {venueLabel[t.venue.area]}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {timeSlotLabel[t.timeSlot]}
                  </Badge>
                </div>
                {!muted && (
                  <FillBar current={t.pairs.length} max={t.tableCount * 2} />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
