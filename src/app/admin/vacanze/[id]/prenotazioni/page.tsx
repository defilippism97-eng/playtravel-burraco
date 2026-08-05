import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { roomTypeLabel } from "@/lib/trip-type";
import { computeTripOccupancy } from "@/lib/trip-status";
import { BookingStatusSelect } from "./booking-status-select";
import { BookingEditForm } from "./booking-edit-form";

export default async function AdminVacanzaPrenotazioniPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      bookings: {
        orderBy: { createdAt: "asc" },
        include: { bookedBy: { select: { name: true, email: true } } },
      },
    },
  });
  if (!trip) notFound();

  const occupancy = computeTripOccupancy(trip.bookings);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Prenotazioni — {trip.title}</h1>
        <p className="text-sm text-muted-foreground">
          {occupancy}
          {trip.maxParticipants != null ? ` / ${trip.maxParticipants}` : ""}{" "}
          posti occupati (in attesa + confermate)
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Elenco prenotazioni</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {trip.bookings.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessuna prenotazione ricevuta.
            </p>
          )}
          {trip.bookings.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">
                  {b.bookedBy.name}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({b.bookedBy.email})
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {roomTypeLabel[b.roomType]}
                  {b.guestNames.length > 0 && ` · con ${b.guestNames.join(", ")}`}
                </p>
                {b.specialRequests && (
                  <p className="text-sm text-muted-foreground">
                    Richieste: {b.specialRequests}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <BookingStatusSelect bookingId={b.id} status={b.status} />
                <BookingEditForm
                  bookingId={b.id}
                  roomType={b.roomType}
                  guestNames={b.guestNames}
                  specialRequests={b.specialRequests}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
