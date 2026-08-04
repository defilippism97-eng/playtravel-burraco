import { prisma } from "@/lib/prisma";

// Struttura vincolata dal gestionale esterno: ordine e intestazioni non
// vanno reinterpretati. Vedi punto 6 delle evolutive concordate.
export const EXPORT_HEADERS = ["ID", "Giocatore", "Squadra", "FT", "FP", "TP", "MP"] as const;

export type ExportRow = [string, string, string, number, string, string, string];

function formatName(player: { firstName: string; lastName: string }) {
  return `${player.lastName} ${player.firstName}`.toUpperCase();
}

export async function buildExportRows(tournamentId: string): Promise<ExportRow[]> {
  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    include: {
      pairs: {
        where: { tableId: { not: null } },
        include: {
          registrations: { include: { player: true } },
          table: true,
        },
      },
    },
  });

  const placedCompletePairs = tournament.pairs.filter((p) => p.registrations.length === 2);

  if (tournament.teamFormat === "SINGOLI") {
    return placedCompletePairs.flatMap((pair) =>
      pair.registrations.map((r): ExportRow => [
        "O",
        formatName(r.player),
        pair.fantasyName ?? "",
        pair.table!.number,
        r.allowReassignment ? "M" : "F",
        "",
        "",
      ]),
    );
  }

  if (tournament.teamFormat === "SQUADRE") {
    const byTable = new Map<string, typeof placedCompletePairs>();
    for (const pair of placedCompletePairs) {
      const list = byTable.get(pair.tableId!) ?? [];
      list.push(pair);
      byTable.set(pair.tableId!, list);
    }
    const rows: ExportRow[] = [];
    for (const [, pairs] of byTable) {
      if (pairs.length !== 2) continue; // tavolo incompleto, non forma una squadra
      const players = pairs.flatMap((p) => p.registrations.map((r) => r.player));
      const fantasyNames = [...new Set(pairs.map((p) => p.fantasyName).filter(Boolean))];
      const anyLocked = pairs.some((p) => p.registrations.some((r) => !r.allowReassignment));
      rows.push([
        "O - O - O - O",
        players.map(formatName).join(" - "),
        fantasyNames.join(" / "),
        pairs[0].table!.number,
        anyLocked ? "F" : "M",
        "",
        "",
      ]);
    }
    return rows;
  }

  // COPPIE (default)
  return placedCompletePairs.map((pair): ExportRow => {
    const anyLocked = pair.registrations.some((r) => !r.allowReassignment);
    return [
      "O - O",
      pair.registrations.map((r) => formatName(r.player)).join(" - "),
      pair.fantasyName ?? "",
      pair.table!.number,
      anyLocked ? "F" : "M",
      "",
      "",
    ];
  });
}
