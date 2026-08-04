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
  occupiedPairs: number;
}): TournamentBadgeState {
  if (!tournament.registrationOpen || tournament.status === "CLOSED") {
    return "chiuse";
  }
  const maxPairs = tournament.tableCount * 2; // 4 posti per tavolo, sempre
  if (tournament.occupiedPairs >= maxPairs) {
    return "sold-out";
  }
  return "aperte";
}
