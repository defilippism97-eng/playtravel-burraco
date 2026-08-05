import { formatTournamentDateTime } from "@/lib/datetime";
import { venueLabel } from "@/lib/tournament-venue";
import type { TournamentVenue } from "@/generated/prisma/enums";

const WHATSAPP_NUMBER = "393476294402";

export function tournamentWhatsAppUrl(tournament: {
  title: string;
  dateTime: Date;
  venue: { name: string; area: TournamentVenue };
}) {
  const message = [
    "Ciao,",
    "vorrei iscrivermi al seguente torneo:",
    `🏆 Torneo: ${tournament.title}`,
    `📅 Data: ${formatTournamentDateTime(tournament.dateTime)}`,
    `📍 Luogo: ${tournament.venue.name} (${venueLabel[tournament.venue.area]})`,
    "Questi sono i nomi delle persone da iscrivere:",
    "____________________________",
    "____________________________",
    "____________________________",
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
