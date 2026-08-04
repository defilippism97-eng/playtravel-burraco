import { z } from "zod";

export const homeContentSchema = z.object({
  heroEyebrow: z.string().trim().min(1),
  heroTitle: z.string().trim().min(1),
  heroSubtitle: z.string().trim().min(1),
  heroMediaId: z.string().nullable().default(null),
});
export type HomeContent = z.infer<typeof homeContentSchema>;
export const defaultHomeContent: HomeContent = {
  heroEyebrow: "Associazione di burraco",
  heroTitle: "Gioca e divertiti con noi",
  heroSubtitle:
    "Tornei di burraco e viaggi in compagnia: trova la prossima serata, prenota il tuo tavolo o parti con noi per il prossimo weekend.",
  heroMediaId: null,
};

export const chiSiamoContentSchema = z.object({
  missionTitle: z.string().trim().min(1),
  missionBody: z.string().trim().min(1),
  missionMediaId: z.string().nullable().default(null),
  storiaTitle: z.string().trim().min(1),
  storiaBody: z.string().trim().default(""),
  presidenteName: z.string().trim().default(""),
  presidenteRole: z.string().trim().default("Presidente"),
  presidenteEmail: z.string().trim().default(""),
  presidentePhone: z.string().trim().default(""),
  presidenteMediaId: z.string().nullable().default(null),
});
export type ChiSiamoContent = z.infer<typeof chiSiamoContentSchema>;
export const defaultChiSiamoContent: ChiSiamoContent = {
  missionTitle: "La nostra mission",
  missionBody:
    "Uniamo la mente del burraco al relax delle vacanze: giochiamo insieme, viaggiamo insieme, stiamo bene insieme.",
  missionMediaId: null,
  storiaTitle: "La nostra storia",
  storiaBody: "",
  presidenteName: "",
  presidenteRole: "Presidente",
  presidenteEmail: "",
  presidentePhone: "",
  presidenteMediaId: null,
};

export const contattiContentSchema = z.object({
  title: z.string().trim().min(1),
  body: z.string().trim().default(""),
  facebookUrl: z.string().trim().default(""),
  whatsappUrl: z.string().trim().default(""),
});
export type ContattiContent = z.infer<typeof contattiContentSchema>;
export const defaultContattiContent: ContattiContent = {
  title: "Contatti e social",
  body: "Seguici sui nostri canali per non perdere tornei e viaggi.",
  facebookUrl: "https://www.facebook.com/61572984722278/",
  whatsappUrl: "https://whatsapp.com/channel/0029Vb2sFeLKLaHsx0wM5k1z",
};
