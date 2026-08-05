import { prisma } from "@/lib/prisma";

export type NotificationTargets = {
  emails: string[];
  totalPeople: number;
  reachableWithoutEmail: number; // persone senza contatto email diretto (aggiunte da altri)
};

export async function getTournamentNotificationTargets(
  tournamentId: string,
): Promise<NotificationTargets> {
  const registrations = await prisma.registration.findMany({
    where: { tournamentId },
    include: { registeredBy: true },
  });
  const emails = [...new Set(registrations.map((r) => r.registeredBy.email))];
  return {
    emails,
    totalPeople: registrations.length,
    reachableWithoutEmail: Math.max(0, registrations.length - emails.length),
  };
}

export async function getTripNotificationTargets(
  tripId: string,
): Promise<NotificationTargets> {
  const bookings = await prisma.tripBooking.findMany({
    where: { tripId, status: { not: "CANCELLED" } },
    include: { bookedBy: true },
  });
  const emails = [...new Set(bookings.map((b) => b.bookedBy.email))];
  const totalPeople = bookings.reduce((sum, b) => sum + 1 + b.guestNames.length, 0);
  return {
    emails,
    totalPeople,
    reachableWithoutEmail: Math.max(0, totalPeople - emails.length),
  };
}
