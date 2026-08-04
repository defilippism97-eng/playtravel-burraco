"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { tripBookingSchema } from "@/lib/validation/trip";
import { computeTripOccupancy } from "@/lib/trip-status";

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

  revalidatePath(`/vacanze/${tripId}`);
  revalidatePath(`/admin/vacanze/${tripId}/prenotazioni`);
  redirect(`/vacanze/${tripId}?prenotato=1`);
}
