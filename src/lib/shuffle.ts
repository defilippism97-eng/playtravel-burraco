import { prisma } from "@/lib/prisma";
import type { Level } from "@/generated/prisma/enums";

const LEVEL_SCORE: Record<Level, number> = {
  BASE: 1,
  MEDIO: 2,
  AVANZATO: 3,
};

const PAIRS_PER_TABLE = 2; // 4 posti per tavolo, sempre

type MovablePlayer = {
  registrationId: string;
  name: string;
  level: Level;
};

export type ShuffleGroup = {
  tableId: string;
  tableNumber: number;
  slot: number;
  registrationIds: string[]; // 1 o 2
  players: MovablePlayer[];
};

export type ShuffleProposal = {
  locked: {
    tableNumber: number;
    slot: number;
    players: { name: string; level: Level }[];
  }[];
  groups: ShuffleGroup[];
  unplaced: MovablePlayer[];
};

// Genera una PROPOSTA di ribilanciamento (non scrive nel DB). Le coppie in
// cui almeno un membro ha allowReassignment=false restano fisse; tutti gli
// altri giocatori (incluse le coppie con un solo posto occupato) vengono
// ri-accoppiati per bilanciare il livello (snake: più alto con più basso) e
// distribuiti sui tavoli con una passata greedy che tiene conto anche del
// livello delle coppie bloccate già sedute.
export async function buildShuffleProposal(
  tournamentId: string,
): Promise<ShuffleProposal> {
  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    include: { tables: { orderBy: { number: "asc" } } },
  });

  const pairs = await prisma.pair.findMany({
    where: { tournamentId },
    include: {
      registrations: { include: { player: true } },
      table: true,
    },
  });

  const locked = pairs.filter((p) =>
    p.registrations.some((r) => !r.allowReassignment),
  );
  const movable = pairs.filter((p) => !locked.includes(p));

  const lockedSummary = locked
    .filter((p) => p.tableId !== null && p.tableSlot !== null)
    .map((p) => ({
      tableNumber: p.table!.number,
      slot: p.tableSlot!,
      players: p.registrations.map((r) => ({
        name: `${r.player.firstName} ${r.player.lastName}`,
        level: r.declaredLevel,
      })),
    }));

  let movablePlayers: MovablePlayer[] = movable.flatMap((p) =>
    p.registrations.map((r) => ({
      registrationId: r.id,
      name: `${r.player.firstName} ${r.player.lastName}`,
      level: r.declaredLevel,
    })),
  );

  // ordina per livello decrescente, con tie-break casuale (altrimenti run
  // ripetute a parità di livello producono sempre lo stesso accoppiamento)
  movablePlayers = movablePlayers
    .map((p) => ({ p, rnd: Math.random() }))
    .sort((a, b) => LEVEL_SCORE[b.p.level] - LEVEL_SCORE[a.p.level] || a.rnd - b.rnd)
    .map((x) => x.p);

  const newPairsPlayers: MovablePlayer[][] = [];
  let lo = 0;
  let hi = movablePlayers.length - 1;
  while (lo < hi) {
    newPairsPlayers.push([movablePlayers[lo], movablePlayers[hi]]);
    lo++;
    hi--;
  }
  const unplaced: MovablePlayer[] = lo === hi ? [movablePlayers[lo]] : [];

  const lockedSlotKeys = new Set(
    locked
      .filter((p) => p.tableId !== null && p.tableSlot !== null)
      .map((p) => `${p.tableId}:${p.tableSlot}`),
  );
  const freeSlots: { tableId: string; tableNumber: number; slot: number }[] = [];
  for (const table of tournament.tables) {
    for (let slot = 1; slot <= PAIRS_PER_TABLE; slot++) {
      if (!lockedSlotKeys.has(`${table.id}:${slot}`)) {
        freeSlots.push({ tableId: table.id, tableNumber: table.number, slot });
      }
    }
  }

  // media corrente per tavolo (punteggio livello), inizializzata con le
  // coppie bloccate già presenti
  const tableRunning = new Map<number, { sum: number; count: number }>();
  for (const l of lockedSummary) {
    const entry = tableRunning.get(l.tableNumber) ?? { sum: 0, count: 0 };
    for (const pl of l.players) entry.sum += LEVEL_SCORE[pl.level];
    entry.count += l.players.length;
    tableRunning.set(l.tableNumber, entry);
  }

  const sortedNewPairs = newPairsPlayers
    .map((pair) => ({
      pair,
      combined: pair.reduce((s, p) => s + LEVEL_SCORE[p.level], 0),
    }))
    .sort((a, b) => b.combined - a.combined);

  const groups: ShuffleGroup[] = [];
  const usedSlotIndexes = new Set<number>();

  for (const { pair, combined } of sortedNewPairs) {
    let bestIdx = -1;
    let bestAvg = Infinity;
    freeSlots.forEach((fs, idx) => {
      if (usedSlotIndexes.has(idx)) return;
      const entry = tableRunning.get(fs.tableNumber) ?? { sum: 0, count: 0 };
      const avg = entry.count === 0 ? 0 : entry.sum / entry.count;
      if (avg < bestAvg) {
        bestAvg = avg;
        bestIdx = idx;
      }
    });

    if (bestIdx === -1) {
      unplaced.push(...pair);
      continue;
    }

    const fs = freeSlots[bestIdx];
    usedSlotIndexes.add(bestIdx);
    const entry = tableRunning.get(fs.tableNumber) ?? { sum: 0, count: 0 };
    entry.sum += combined;
    entry.count += pair.length;
    tableRunning.set(fs.tableNumber, entry);

    groups.push({
      tableId: fs.tableId,
      tableNumber: fs.tableNumber,
      slot: fs.slot,
      registrationIds: pair.map((p) => p.registrationId),
      players: pair,
    });
  }

  groups.sort((a, b) => a.tableNumber - b.tableNumber || a.slot - b.slot);

  return { locked: lockedSummary, groups, unplaced };
}

// Applica una proposta (generata da buildShuffleProposal e confermata
// dall'admin) dentro un'unica transazione. Le coppie coinvolte vengono
// smontate e ricreate: i capacitySlot liberati dalle vecchie coppie sono
// riutilizzati dalle nuove (il conteggio non può mai aumentare, un
// ri-accoppiamento produce al più lo stesso numero di coppie di partenza).
export async function applyShuffleProposal(
  tournamentId: string,
  groups: { tableId: string; slot: number; registrationIds: string[] }[],
) {
  await prisma.$transaction(async (tx) => {
    const allRegIds = groups.flatMap((g) => g.registrationIds);
    const regs = await tx.registration.findMany({
      where: { id: { in: allRegIds }, tournamentId },
      select: { id: true, pairId: true },
    });
    if (regs.length !== allRegIds.length) {
      throw new Error(
        "Alcune iscrizioni della proposta non sono più valide: rigenera la proposta.",
      );
    }
    const movablePairIds = [...new Set(regs.map((r) => r.pairId))];
    const movablePairs = await tx.pair.findMany({
      where: { id: { in: movablePairIds } },
      select: { capacitySlot: true },
    });
    const freeSlots = movablePairs.map((p) => p.capacitySlot);

    // libera i tavoli assegnati alle coppie che stiamo per smontare, così
    // le nuove coppie possono occupare eventualmente le stesse posizioni
    await tx.pair.updateMany({
      where: { id: { in: movablePairIds } },
      data: { tableId: null, tableSlot: null },
    });

    for (const group of groups) {
      const capacitySlot = freeSlots.pop();
      if (capacitySlot === undefined) {
        throw new Error(
          "Errore interno: slot di capienza insufficienti per lo shuffle.",
        );
      }
      const newPair = await tx.pair.create({
        data: {
          tournamentId,
          capacitySlot,
          tableId: group.tableId,
          tableSlot: group.slot,
        },
      });
      for (let i = 0; i < group.registrationIds.length; i++) {
        await tx.registration.update({
          where: { id: group.registrationIds[i] },
          data: { pairId: newPair.id, seatInPair: i + 1 },
        });
      }
    }

    await tx.pair.deleteMany({ where: { id: { in: movablePairIds } } });
  });
}
