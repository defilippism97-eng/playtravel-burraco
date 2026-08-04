import { z } from "zod";
import { fromLocalDateTimeInput } from "@/lib/datetime";
import { TimeSlot, TournamentTeamFormat, BuffetMode } from "@/generated/prisma/enums";

const timeSlotValues = Object.values(TimeSlot) as [TimeSlot, ...TimeSlot[]];
const teamFormatValues = Object.values(TournamentTeamFormat) as [
  TournamentTeamFormat,
  ...TournamentTeamFormat[],
];
const buffetModeValues = Object.values(BuffetMode) as [BuffetMode, ...BuffetMode[]];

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
  venueId: z.string().trim().min(1, "Indica la sede del torneo."),
  timeSlot: z.enum(timeSlotValues, "Indica la fascia oraria."),
  format: z.string().trim().min(2, "Indica la tipologia di torneo."),
  teamFormat: z.enum(teamFormatValues, "Indica il formato del torneo."),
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
  buffetMode: z.enum(buffetModeValues, "Indica la modalità buffet."),
  tableCount: z.coerce
    .number()
    .int()
    .min(1, "Almeno 1 tavolo.")
    .max(60, "Massimo 60 tavoli."),
});

export type TournamentInput = z.infer<typeof tournamentSchema>;
