export type TournamentBadgeState = "aperte" | "sold-out" | "chiuse";

export const tournamentBadgeLabel: Record<TournamentBadgeState, string> = {
  aperte: "Iscrizioni aperte",
  "sold-out": "Sold out",
  chiuse: "Iscrizioni chiuse",
};

export function computeTournamentBadge(tournament: {
  registrationOpen: boolean;
  status: string;
  tableCount: number;
  seatsPerTable: number;
  occupiedPairSlots: number;
}): TournamentBadgeState {
  if (!tournament.registrationOpen || tournament.status === "CLOSED") {
    return "chiuse";
  }
  const totalPairSlots =
    tournament.tableCount * Math.floor(tournament.seatsPerTable / 2);
  if (tournament.occupiedPairSlots >= totalPairSlots) {
    return "sold-out";
  }
  return "aperte";
}
