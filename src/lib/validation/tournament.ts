import { z } from "zod";
import { fromLocalDateTimeInput } from "@/lib/datetime";

export const tournamentSchema = z.object({
  title: z.string().trim().min(3, "Il titolo deve avere almeno 3 caratteri."),
  dateTime: z
    .string()
    .min(1, "Indica data e ora del torneo.")
    .transform((val) => fromLocalDateTimeInput(val))
    .refine((d) => !Number.isNaN(d.getTime()), "Data non valida."),
  location: z.string().trim().min(2, "Indica il nome della location."),
  address: z.string().trim().min(5, "Indica l'indirizzo completo."),
  format: z.string().trim().min(2, "Indica la tipologia di torneo."),
  infoText: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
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
