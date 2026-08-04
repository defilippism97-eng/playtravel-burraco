import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDateRange } from "@/lib/datetime";
import { BookingForm } from "./booking-form";

export default async function PrenotazionePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const me = await prisma.user.findUniqueOrThrow({
    where: { id: session!.user.id },
    select: { phone: true },
  });
  if (!me.phone) {
    redirect(
      `/account/completa-profilo?callbackUrl=${encodeURIComponent(`/vacanze/${id}/prenotazione`)}`,
    );
  }

  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) notFound();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{trip.title}</h1>
        <p className="text-muted-foreground">
          {formatDateRange(trip.dateStart, trip.dateEnd)} · {trip.location}
        </p>
      </div>
      <BookingForm tripId={trip.id} />
    </div>
  );
}
