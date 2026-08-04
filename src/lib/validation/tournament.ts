import { z } from "zod";
import { fromLocalDateTimeInput } from "@/lib/datetime";
import { TournamentVenue, TimeSlot } from "@/generated/prisma/enums";

const venueValues = Object.values(TournamentVenue) as [
  TournamentVenue,
  ...TournamentVenue[],
];
const timeSlotValues = Object.values(TimeSlot) as [TimeSlot, ...TimeSlot[]];

function optionalEuroToCents(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v.replace(",", "."));
  if (Number.isNaN(n)) return undefined;
  return Math.round(n * 100);
}

export const tournamentSchema = z.object({
  title: z.string().trim().min(3, "Il titolo deve avere almeno 3 caratteri."),
  dateTime: z
    .string()
    .min(1, "Indica data e ora del torneo.")
    .transform((val) => fromLocalDateTimeInput(val))
    .refine((d) => !Number.isNaN(d.getTime()), "Data non valida."),
  venue: z.enum(venueValues, "Indica la sede del torneo."),
  timeSlot: z.enum(timeSlotValues, "Indica la fascia oraria."),
  locationName: z.string().trim().min(2, "Indica il nome della location."),
  address: z.string().trim().min(5, "Indica l'indirizzo completo."),
  format: z.string().trim().min(2, "Indica la tipologia di torneo."),
  schedule: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  infoText: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  feeTournament: z
    .string()
    .optional()
    .transform(optionalEuroToCents),
  feeBuffet: z
    .string()
    .optional()
    .transform(optionalEuroToCents),
  tableCount: z.coerce
    .number()
    .int()
    .min(1, "Almeno 1 tavolo.")
    .max(60, "Massimo 60 tavoli."),
  seatsPerTable: z.coerce
    .number()
    .int()
    .min(2, "Minimo 2 posti per tavolo.")
    .max(8, "Massimo 8 posti per tavolo."),
});

export type TournamentInput = z.infer<typeof tournamentSchema>;
