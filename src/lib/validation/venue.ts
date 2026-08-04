import { z } from "zod";
import { TournamentVenue } from "@/generated/prisma/enums";

const areaValues = Object.values(TournamentVenue) as [
  TournamentVenue,
  ...TournamentVenue[],
];

function optionalCoord(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export const venueSchema = z.object({
  area: z.enum(areaValues, "Indica l'area."),
  name: z.string().trim().min(2, "Indica il nome della struttura."),
  address: z.string().trim().min(5, "Indica l'indirizzo completo."),
  lat: z.string().optional().transform(optionalCoord),
  lng: z.string().optional().transform(optionalCoord),
});

export type VenueInput = z.infer<typeof venueSchema>;
