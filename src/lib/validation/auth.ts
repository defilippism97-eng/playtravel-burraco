import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Inserisci il nome."),
  lastName: z.string().trim().min(1, "Inserisci il cognome."),
  phone: z.string().trim().min(6, "Inserisci un numero di cellulare valido."),
  email: z.email("Indirizzo email non valido."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
  privacyAccepted: z.literal("on", {
    error: "Devi accettare l'informativa privacy per registrarti.",
  }),
});
