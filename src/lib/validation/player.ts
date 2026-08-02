import { z } from "zod";

export const playerSchema = z.object({
  firstName: z.string().trim().min(1, "Inserisci il nome."),
  lastName: z.string().trim().min(1, "Inserisci il cognome."),
  phone: z.string().trim().min(6, "Inserisci un numero di cellulare valido."),
  level: z.enum(["AMATORE", "INTERMEDIO", "PROFESSIONISTA"], {
    error: "Seleziona un livello di gioco.",
  }),
  consentDeclared: z.literal("on", {
    error:
      "Devi dichiarare di aver informato la persona e di essere autorizzato a fornire i suoi dati.",
  }),
});
