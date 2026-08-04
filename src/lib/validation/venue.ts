import { z } from "zod";
import { TournamentVenue } from "@/generated/prisma/enums";

const areaValues = Object.values(TournamentVenue) as [
  TournamentVenue,
  ...TournamentVenue[],
];

export const venueSchema = z.object({
  area: z.enum(areaValues, "Indica l'area."),
  name: z.string().trim().min(2, "Indica il nome della struttura."),
  address: z.string().trim().min(5, "Indica l'indirizzo completo."),
});

export type VenueInput = z.infer<typeof venueSchema>;
