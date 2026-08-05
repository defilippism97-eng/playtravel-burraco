import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateRange } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { FocalImage } from "@/components/focal-image";
import { tripTypeLabel } from "@/lib/trip-type";
import {
  computeTripOccupancy,
  computeTripBadge,
  tripBadgeLabel,
} from "@/lib/trip-status";
import { VacanzeFilters } from "./vacanze-filters";
import { getAppSettings } from "@/lib/user-access";
import type { TripType } from "@/generated/prisma/enums";

export const metadata = {
  title: "Vacanze e viaggi",
};

const badgeClass: Record<string, string> = {
  aperte: "bg-brand-green text-brand-cream hover:bg-brand-green",
  "sold-out": "bg-muted-foreground text-background hover:bg-muted-foreground",
  chiuse: "bg-brand-red text-brand-cream hover:bg-brand-red",
};

export default async function VacanzePage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  const type = tipo as TripType | undefined;

  const now = new Date();
  const [trips, settings] = await Promise.all([
    prisma.trip.findMany({
      where: {
        status: "PUBLISHED",
        dateEnd: { gte: now },
        ...(type ? { type } : {}),
      },
      orderBy: { dateStart: "asc" },
      include: {
        posterMedia: true,
        bookings: { select: { status: true, guestNames: true } },
      },
    }),
    getAppSettings(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
          Vacanze e viaggi
        </h1>
        <p className="text-muted-foreground">
          Weekend, settimane e festività da vivere insieme, tra burraco e
          relax.
        </p>
      </div>

      {settings.showVacanzeFilters && <VacanzeFilters />}

      {trips.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nessun viaggio in programma con questi filtri.
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
        {trips.map((trip) => {
          const badge = computeTripBadge({
            registrationOpen: trip.registrationOpen,
            status: trip.status,
            maxParticipants: trip.maxParticipants,
            occupancy: computeTripOccupancy(trip.bookings),
          });
          return (
            <Link
              key={trip.id}
              href={`/vacanze/${trip.id}`}
              className="group flex flex-col gap-2 overflow-hidden rounded-xl border transition-colors hover:bg-muted/50"
            >
              <div className="relative aspect-3/4 w-full overflow-hidden bg-muted">
                {trip.posterMedia ? (
                  <FocalImage
                    media={trip.posterMedia}
                    alt={trip.title}
                    sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                    {trip.title}
                  </div>
                )}
                <Badge className={`absolute top-2 left-2 text-[10px] ${badgeClass[badge]}`}>
                  {tripBadgeLabel[badge]}
                </Badge>
              </div>
              <div className="flex flex-col gap-1 p-3 pt-1">
                <Badge variant="outline" className="w-fit text-[10px]">
                  {tripTypeLabel[trip.type]}
                </Badge>
                <p className="font-medium">{trip.title}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateRange(trip.dateStart, trip.dateEnd)}
                </p>
                <p className="text-xs text-muted-foreground">{trip.location}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
