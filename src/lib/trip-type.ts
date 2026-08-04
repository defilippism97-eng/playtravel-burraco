import type { TripType, RoomType } from "@/generated/prisma/enums";

export const tripTypeLabel: Record<TripType, string> = {
  WEEKEND: "Weekend speciale Burraco",
  SETTIMANA: "Settimana speciale Burraco",
  FESTIVITA: "Capodanno/Festività con Burraco",
};

export const tripTypeOptions = Object.entries(tripTypeLabel) as [
  TripType,
  string,
][];

export const roomTypeLabel: Record<RoomType, string> = {
  SINGOLA: "Singola",
  DOPPIA: "Doppia",
  MATRIMONIALE: "Matrimoniale",
  FAMILY: "Family",
};

export const roomTypeOptions = Object.entries(roomTypeLabel) as [
  RoomType,
  string,
][];
