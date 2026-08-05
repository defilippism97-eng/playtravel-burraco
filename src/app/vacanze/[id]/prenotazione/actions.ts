"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { tripBookingSchema } from "@/lib/validation/trip";
import { computeTripOccupancy } from "@/lib/trip-status";
import { roomTypeLabel } from "@/lib/trip-type";
import { sendEmail, NOTIFICATION_RECIPIENTS } from "@/lib/email";
import { NewTripBookingEmail } from "@emails/new-trip-booking-email";
import { RegistrationChangedEmail } from "@emails/registration-changed-email";
import { ensureMembershipForDate } from "@/lib/membership";
import { MEMBERSHIP_FEE_CENTS } from "@/lib/membership-cycle";
import { formatEuro } from "@/lib/currency";

export async function createTripBooking(tripId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Devi accedere per prenotare.");
  }

  const parsed = tripBookingSchema.safeParse({
    roomType: formData.get("roomType"),
    guestNames: formData.get("guestNames"),
    specialRequests: formData.get("specialRequests"),
    privacyAccepted: formData.get("privacyAccepted"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }
  const data = parsed.data;

  const trip = await prisma.trip.findUniqueOrThrow({
    where: { id: tripId },
    include: { bookings: { select: { status: true, guestNames: true, bookedByUserId: true } } },
  });

  const alreadyBooked = trip.bookings.some(
    (b) => b.bookedByUserId === session.user.id && b.status !== "CANCELLED",
  );
  if (alreadyBooked) {
    throw new Error("Hai già una prenotazione attiva per questo viaggio.");
  }

  const occupancy = computeTripOccupancy(trip.bookings);
  const partySize = 1 + data.guestNames.length;
  const overCapacity =
    trip.maxParticipants != null && occupancy + partySize > trip.maxParticipants;

  const priceCents = trip.priceCents;
  const purchaseDate = new Date();

  const membershipResult = await prisma.$transaction(async (tx) => {
    const result = await ensureMembershipForDate(
      tx,
      session.user.id,
      trip.dateStart,
      purchaseDate,
      "TRIP_BOOKING",
    );
    const membershipFeeCents = result.alreadyCovered ? 0 : MEMBERSHIP_FEE_CENTS;

    await tx.tripBooking.create({
      data: {
        tripId,
        bookedByUserId: session.user.id,
        roomType: data.roomType,
        guestNames: data.guestNames,
        specialRequests: data.specialRequests,
        priceCents,
        membershipFeeCents,
        status: overCapacity ? "WAITLIST" : "PENDING",
        privacyAcceptedAt: new Date(),
      },
    });

    return { ...result, membershipFeeCents };
  });

  const totalCents =
    (priceCents ?? 0) * partySize + membershipResult.membershipFeeCents;

  let detail = `Camera ${roomTypeLabel[data.roomType]}, ${partySize} ${partySize === 1 ? "persona" : "persone"}. Totale: ${formatEuro(totalCents)}.`;
  if (!membershipResult.alreadyCovered) {
    detail += ` Tesseramento aggiunto automaticamente (${formatEuro(MEMBERSHIP_FEE_CENTS)}, non risultava coperto per la data del viaggio).`;
  }
  if (membershipResult.bonusCycleCreated) {
    detail += " Emesso gratuitamente anche il ciclo di tesseramento successivo (tessera corta).";
  }

  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Nuova prenotazione: ${trip.title}`,
    react: NewTripBookingEmail({
      tripTitle: trip.title,
      bookedByName: session.user.name ?? session.user.email ?? "un utente",
      bookedByEmail: session.user.email ?? "",
      roomType: roomTypeLabel[data.roomType],
      guestNames: data.guestNames,
      detail,
    }),
    type: "new-booking",
    tripId,
    userId: session.user.id,
  });

  revalidatePath(`/vacanze/${tripId}`);
  revalidatePath(`/admin/vacanze/${tripId}/prenotazioni`);
  redirect(`/vacanze/${tripId}?prenotato=1`);
}

const editBookingSchema = tripBookingSchema.omit({ privacyAccepted: true });

// Modifica la propria prenotazione (o quella delle persone aggiunte come
// accompagnatori): stessa idea delle iscrizioni torneo, disponibile in
// qualsiasi momento dalla scheda del viaggio.
export async function updateTripBooking(bookingId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Devi accedere.");

  const booking = await prisma.tripBooking.findUnique({
    where: { id: bookingId },
    include: { trip: { select: { title: true } } },
  });
  if (!booking || booking.bookedByUserId !== session.user.id) {
    throw new Error("Prenotazione non trovata.");
  }

  const parsed = editBookingSchema.safeParse({
    roomType: formData.get("roomType"),
    guestNames: formData.get("guestNames"),
    specialRequests: formData.get("specialRequests"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dati non validi.");
  }

  await prisma.tripBooking.update({
    where: { id: bookingId },
    data: {
      roomType: parsed.data.roomType,
      guestNames: parsed.data.guestNames,
      specialRequests: parsed.data.specialRequests,
    },
  });

  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Modifica prenotazione: ${booking.trip.title}`,
    react: RegistrationChangedEmail({
      eventTitle: booking.trip.title,
      eventTypeLabel: "viaggio",
      actionLabel: "Modifica prenotazione",
      detail: `Camera ${roomTypeLabel[parsed.data.roomType]}, accompagnatori: ${parsed.data.guestNames.join(", ") || "nessuno"}.`,
      changedByName: session.user.name ?? session.user.email ?? "un utente",
      changedByEmail: session.user.email ?? "",
    }),
    type: "booking-updated",
    tripId: booking.tripId,
    userId: session.user.id,
  });

  revalidatePath(`/vacanze/${booking.tripId}`);
  revalidatePath(`/admin/vacanze/${booking.tripId}/prenotazioni`);
}

export async function cancelTripBooking(bookingId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Devi accedere.");

  const booking = await prisma.tripBooking.findUnique({
    where: { id: bookingId },
    include: { trip: { select: { title: true } } },
  });
  if (!booking || booking.bookedByUserId !== session.user.id) {
    throw new Error("Prenotazione non trovata.");
  }

  await prisma.tripBooking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Cancellazione prenotazione: ${booking.trip.title}`,
    react: RegistrationChangedEmail({
      eventTitle: booking.trip.title,
      eventTypeLabel: "viaggio",
      actionLabel: "Cancellazione prenotazione",
      detail: "La prenotazione è stata annullata dall'utente.",
      changedByName: session.user.name ?? session.user.email ?? "un utente",
      changedByEmail: session.user.email ?? "",
    }),
    type: "booking-cancelled",
    tripId: booking.tripId,
    userId: session.user.id,
  });

  revalidatePath(`/vacanze/${booking.tripId}`);
  revalidatePath(`/admin/vacanze/${booking.tripId}/prenotazioni`);
}
