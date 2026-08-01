import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Inserisci nome e cognome."),
  email: z.email("Indirizzo email non valido."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
  privacyAccepted: z.literal("on", {
    error: "Devi accettare l'informativa privacy per registrarti.",
  }),
});
