export type TripBadgeState = "aperte" | "sold-out" | "chiuse";

export const tripBadgeLabel: Record<TripBadgeState, string> = {
  aperte: "Iscrizioni aperte",
  "sold-out": "Sold out",
  chiuse: "Iscrizioni chiuse",
};

export function computeTripOccupancy(
  bookings: { status: string; guestNames: string[] }[],
) {
  return bookings
    .filter((b) => b.status === "PENDING" || b.status === "CONFIRMED")
    .reduce((sum, b) => sum + 1 + b.guestNames.length, 0);
}

export function computeTripBadge(trip: {
  registrationOpen: boolean;
  status: string;
  maxParticipants: number | null;
  occupancy: number;
}): TripBadgeState {
  if (!trip.registrationOpen || trip.status === "CLOSED") {
    return "chiuse";
  }
  if (trip.maxParticipants != null && trip.occupancy >= trip.maxParticipants) {
    return "sold-out";
  }
  return "aperte";
}
