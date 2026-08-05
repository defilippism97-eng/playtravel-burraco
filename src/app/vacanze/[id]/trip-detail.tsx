import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { formatDateRange } from "@/lib/datetime";
import { tripTypeLabel } from "@/lib/trip-type";
import { computeTripOccupancy, computeTripBadge, tripBadgeLabel } from "@/lib/trip-status";
import { FocalImage } from "@/components/focal-image";
import { Lightbox } from "@/components/lightbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { googleMapsSearchUrl } from "@/lib/tournament-links";
import { formatEuro } from "@/lib/currency";
import { MyBooking } from "./prenotazione/my-booking";

const badgeClass: Record<string, string> = {
  aperte: "bg-brand-green text-brand-cream hover:bg-brand-green",
  "sold-out": "bg-muted-foreground text-background hover:bg-muted-foreground",
  chiuse: "bg-brand-red text-brand-cream hover:bg-brand-red",
};

export async function TripDetail({ id }: { id: string }) {
  const [trip, session] = await Promise.all([
    prisma.trip.findUnique({
      where: { id },
      include: {
        posterMedia: true,
        gallery: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          include: { media: true },
        },
        bookings: { select: { status: true, guestNames: true } },
      },
    }),
    auth(),
  ]);

  if (!trip) notFound();
  const isAdmin = session?.user?.role === "ADMIN";
  if (trip.status !== "PUBLISHED" && !isAdmin) notFound();

  const myBooking = session?.user
    ? await prisma.tripBooking.findFirst({
        where: { tripId: id, bookedByUserId: session.user.id, status: { not: "CANCELLED" } },
        select: {
          id: true,
          status: true,
          roomType: true,
          guestNames: true,
          specialRequests: true,
        },
      })
    : null;

  const occupancy = computeTripOccupancy(trip.bookings);
  const badge = computeTripBadge({
    registrationOpen: trip.registrationOpen,
    status: trip.status,
    maxParticipants: trip.maxParticipants,
    occupancy,
  });

  return (
    <div className="flex flex-col gap-6">
      {trip.status !== "PUBLISHED" && (
        <Badge variant="secondary" className="self-start">
          Anteprima admin — viaggio non ancora pubblicato
        </Badge>
      )}

      {trip.posterMedia ? (
        <Lightbox src={trip.posterMedia.url} alt={trip.title}>
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg border bg-muted">
            <FocalImage
              media={trip.posterMedia}
              alt={trip.title}
              sizes="(min-width: 640px) 600px, 100vw"
              priority
            />
          </div>
        </Lightbox>
      ) : (
        <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-lg border bg-muted p-4 text-center text-sm text-muted-foreground">
          {trip.title}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={badgeClass[badge]}>{tripBadgeLabel[badge]}</Badge>
          <Badge variant="outline">{tripTypeLabel[trip.type]}</Badge>
        </div>
        <h1 className="text-2xl font-semibold">{trip.title}</h1>
        {trip.subtitle && <p className="text-muted-foreground">{trip.subtitle}</p>}
        <p className="font-medium">{formatDateRange(trip.dateStart, trip.dateEnd)}</p>
        {trip.priceCents != null && (
          <p className="text-xl font-semibold">
            {formatEuro(trip.priceCents)}{" "}
            <span className="text-sm font-normal text-muted-foreground">a persona</span>
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          {trip.location}
          {trip.address && (
            <>
              {" · "}
              <a
                href={googleMapsSearchUrl(trip.address)}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Vedi su mappa
              </a>
            </>
          )}
        </p>

        <div className="mt-2">
          {myBooking ? (
            <MyBooking booking={myBooking} />
          ) : (
            <Button asChild disabled={badge !== "aperte"}>
              <Link
                href={
                  session?.user
                    ? `/vacanze/${trip.id}/prenotazione`
                    : `/login?callbackUrl=${encodeURIComponent(`/vacanze/${trip.id}/prenotazione`)}`
                }
                aria-disabled={badge !== "aperte"}
                className={badge !== "aperte" ? "pointer-events-none opacity-50" : ""}
              >
                {badge === "aperte" ? "Prenota questo viaggio" : "Prenotazioni non disponibili"}
              </Link>
            </Button>
          )}
          {trip.maxParticipants != null && (
            <p className="mt-2 text-xs text-muted-foreground">
              {occupancy} / {trip.maxParticipants} posti occupati
            </p>
          )}
        </div>
      </div>

      {trip.description && (
        <section>
          <h2 className="mb-1 text-lg font-medium">Il pacchetto</h2>
          <p className="whitespace-pre-wrap text-sm">{trip.description}</p>
        </section>
      )}

      {trip.includes.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-medium">Cosa è incluso</h2>
          <ul className="flex flex-wrap gap-2">
            {trip.includes.map((item) => (
              <li key={item} className="rounded-md bg-muted px-2.5 py-1 text-sm">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {trip.gallery.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-medium">Galleria</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {trip.gallery.map((item) => (
              <Lightbox key={item.id} src={item.media.url} alt={trip.title}>
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <FocalImage media={item.media} alt="" sizes="(min-width: 640px) 33vw, 50vw" />
                </div>
              </Lightbox>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
