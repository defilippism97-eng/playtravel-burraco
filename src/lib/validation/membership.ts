import { z } from "zod";
import { fromLocalDateInput } from "@/lib/datetime";
import { isValidCodiceFiscale } from "@/lib/codice-fiscale";

export const membershipApplicationSchema = z.object({
  firstName: z.string().trim().min(1, "Indica il nome."),
  lastName: z.string().trim().min(1, "Indica il cognome."),
  birthPlace: z.string().trim().min(1, "Indica il luogo di nascita."),
  birthDate: z
    .string()
    .min(1, "Indica la data di nascita.")
    .transform((val) => fromLocalDateInput(val)),
  residenceCity: z.string().trim().min(1, "Indica la città di residenza."),
  residenceAddress: z.string().trim().min(1, "Indica l'indirizzo di residenza."),
  postalCode: z.string().trim().min(4, "Indica il CAP."),
  phone: z.string().trim().min(5, "Indica un numero di telefono."),
  email: z.string().trim().email("Indica un'email valida."),
  fiscalCode: z
    .string()
    .trim()
    .toUpperCase()
    .refine(isValidCodiceFiscale, "Codice fiscale non valido."),
  statuteAccepted: z
    .string()
    .optional()
    .refine((v) => v === "on", "Devi accettare lo statuto dell'associazione."),
  privacyAccepted: z
    .string()
    .optional()
    .refine((v) => v === "on", "Devi accettare l'informativa privacy."),
});

export type MembershipApplicationInput = z.infer<typeof membershipApplicationSchema>;
