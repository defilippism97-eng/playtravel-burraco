import type { TimeSlot, TournamentVenue } from "@/generated/prisma/enums";

export const venueLabel: Record<TournamentVenue, string> = {
  FRASCATI: "Frascati",
  COLONNA: "Colonna",
  VILLAGGIO_PRENESTINO: "Villaggio Prenestino",
  CASTELVERDE: "Castelverde",
};

export const timeSlotLabel: Record<TimeSlot, string> = {
  POMERIDIANO: "Pomeridiano",
  SERALE: "Serale",
};

export const venueOptions = Object.entries(venueLabel) as [
  TournamentVenue,
  string,
][];

export const timeSlotOptions = Object.entries(timeSlotLabel) as [
  TimeSlot,
  string,
][];
