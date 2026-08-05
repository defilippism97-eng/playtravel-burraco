import type { TournamentAvailability } from "@/generated/prisma/enums";

// Le iscrizioni ai tornei avvengono via WhatsApp: nessun conteggio
// automatico dei posti, questo stato è impostato a mano dall'admin.
export const availabilityLabel: Record<TournamentAvailability, string> = {
  APERTO: "Iscrizioni aperte",
  QUASI_PIENO: "Quasi pieno",
  SOLD_OUT: "Sold out",
  CHIUSO: "Iscrizioni chiuse",
};

export const availabilityBadgeClass: Record<TournamentAvailability, string> = {
  APERTO: "bg-brand-green text-brand-cream hover:bg-brand-green",
  QUASI_PIENO: "bg-brand-gold text-brand-navy-deep hover:bg-brand-gold",
  SOLD_OUT: "bg-muted-foreground text-background hover:bg-muted-foreground",
  CHIUSO: "bg-brand-red text-brand-cream hover:bg-brand-red",
};

export const availabilityOptions = Object.entries(availabilityLabel) as [
  TournamentAvailability,
  string,
][];
