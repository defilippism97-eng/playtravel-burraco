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

  await prisma.tripBooking.create({
    data: {
      tripId,
      bookedByUserId: session.user.id,
      roomType: data.roomType,
      guestNames: data.guestNames,
      specialRequests: data.specialRequests,
      status: overCapacity ? "WAITLIST" : "PENDING",
      privacyAcceptedAt: new Date(),
    },
  });

  await sendEmail({
    to: NOTIFICATION_RECIPIENTS,
    subject: `Nuova prenotazione: ${trip.title}`,
    react: NewTripBookingEmail({
      tripTitle: trip.title,
      bookedByName: session.user.name ?? session.user.email ?? "un utente",
      bookedByEmail: session.user.email ?? "",
      roomType: roomTypeLabel[data.roomType],
      guestNames: data.guestNames,
    }),
    type: "new-booking",
    tripId,
    userId: session.user.id,
  });

  revalidatePath(`/vacanze/${tripId}`);
  revalidatePath(`/admin/vacanze/${tripId}/prenotazioni`);
  redirect(`/vacanze/${tripId}?prenotato=1`);
}
