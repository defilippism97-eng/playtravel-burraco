import * as XLSX from "xlsx";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { Level, TournamentTeamFormat } from "@/generated/prisma/enums";
import { withSavepoint } from "@/lib/db-savepoint";

// Importazione massiva di partecipanti di test, nello stesso formato del
// file di export (vedi lib/export-tournament.ts): ogni coppia/singolo/
// squadra creata viene taggata con un ImportBatch, così l'intero batch è
// rimovibile in blocco senza lasciare tracce manuali nel database reale
// — vedi punto 11 delle evolutive concordate.

export class TournamentFullError extends Error {}

const DEFAULT_LEVEL: Level = "BASE";

function isUniqueViolation(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
  );
}

function titleCase(word: string) {
  return word.length === 0 ? word : word[0].toUpperCase() + word.slice(1).toLowerCase();
}

// L'export scrive i nomi come "COGNOME NOME" (tutto maiuscolo, vedi
// formatName in export-tournament.ts): qui invertiamo l'operazione con
// l'ultima parola come nome e il resto come cognome. Euristica accettabile
// solo perché l'importazione è pensata per dati di test round-trip.
function splitName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "?", lastName: "?" };
  if (parts.length === 1) return { firstName: titleCase(parts[0]), lastName: titleCase(parts[0]) };
  const firstName = titleCase(parts[parts.length - 1]);
  const lastName = parts.slice(0, -1).map(titleCase).join(" ");
  return { firstName, lastName };
}

export type ImportRow = {
  giocatore: string;
  squadra: string;
  ft: string;
  fp: string;
};

export function parseImportFile(buffer: ArrayBuffer): ImportRow[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false }) as unknown[][];
  const [, ...data] = rows; // scarta l'intestazione
  return data
    .filter((r) => r && r[1])
    .map((r) => ({
      giocatore: String(r[1] ?? "").trim(),
      squadra: String(r[2] ?? "").trim(),
      ft: String(r[3] ?? "").trim(),
      fp: String(r[4] ?? "").trim().toUpperCase(),
    }));
}

type PairUnit = {
  names: string[]; // 1 o 2 nomi
  fantasyName?: string;
  allowReassignment: boolean;
  tableNumber: number | null;
};

function parseTableNumber(ft: string): number | null {
  if (!ft) return null;
  const n = Number(ft);
  return Number.isFinite(n) ? n : null;
}

function buildPairUnits(teamFormat: TournamentTeamFormat, rows: ImportRow[]): PairUnit[] {
  if (teamFormat === "SQUADRE") {
    const units: PairUnit[] = [];
    for (const row of rows) {
      const names = row.giocatore.split(" - ").map((s) => s.trim()).filter(Boolean);
      const fantasyNames = row.squadra.split(" / ").map((s) => s.trim()).filter(Boolean);
      const tableNumber = parseTableNumber(row.ft);
      const allowReassignment = row.fp !== "F";
      for (let i = 0; i < names.length; i += 2) {
        const pairNames = names.slice(i, i + 2);
        if (pairNames.length === 0) continue;
        units.push({
          names: pairNames,
          fantasyName: fantasyNames[i / 2] ?? fantasyNames[0],
          allowReassignment,
          tableNumber,
        });
      }
    }
    return units;
  }

  if (teamFormat === "SINGOLI") {
    // Ogni riga = un giocatore singolo. Ricostruiamo le coppie
    // raggruppando 2 righe per volta in base al numero di tavolo (FT), nello
    // stesso ordine in cui compaiono nel file — valido solo per file
    // generati dal nostro stesso export.
    const units: PairUnit[] = [];
    const byTable = new Map<string, ImportRow[]>();
    const withoutTable: ImportRow[] = [];
    for (const row of rows) {
      if (row.ft) {
        const list = byTable.get(row.ft) ?? [];
        list.push(row);
        byTable.set(row.ft, list);
      } else {
        withoutTable.push(row);
      }
    }
    for (const [ft, list] of byTable) {
      const tableNumber = parseTableNumber(ft);
      for (let i = 0; i < list.length; i += 2) {
        const chunk = list.slice(i, i + 2);
        units.push({
          names: chunk.map((r) => r.giocatore),
          fantasyName: chunk[0]?.squadra || chunk[1]?.squadra || undefined,
          allowReassignment: chunk.every((r) => r.fp !== "F"),
          tableNumber,
        });
      }
    }
    for (const row of withoutTable) {
      units.push({
        names: [row.giocatore],
        fantasyName: row.squadra || undefined,
        allowReassignment: row.fp !== "F",
        tableNumber: null,
      });
    }
    return units;
  }

  // COPPIE (default)
  return rows.map((row) => ({
    names: row.giocatore.split(" - ").map((s) => s.trim()).filter(Boolean),
    fantasyName: row.squadra || undefined,
    allowReassignment: row.fp !== "F",
    tableNumber: parseTableNumber(row.ft),
  }));
}

export async function importTournamentParticipants(
  tournamentId: string,
  importedByUserId: string,
  rows: ImportRow[],
) {
  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    select: { teamFormat: true, tableCount: true },
  });
  const maxSlots = tournament.tableCount * 2;
  const units = buildPairUnits(tournament.teamFormat, rows).filter((u) => u.names.length > 0);

  if (units.length === 0) {
    throw new Error("Nessuna riga valida trovata nel file.");
  }

  const batch = await prisma.importBatch.create({ data: { tournamentId } });
  const tableSlotUsed = new Map<number, number>();
  let createdPairs = 0;

  try {
    for (const unit of units) {
      await prisma.$transaction(async (tx) => {
        const players = [];
        for (const name of unit.names) {
          const { firstName, lastName } = splitName(name);
          players.push(
            await tx.player.create({
              data: {
                createdByUserId: importedByUserId,
                firstName,
                lastName,
                phone: "",
                level: DEFAULT_LEVEL,
                consentDeclaredAt: new Date(),
                importBatchId: batch.id,
              },
            }),
          );
        }

        let pair = null;
        for (let slot = 1; slot <= maxSlots; slot++) {
          try {
            pair = await withSavepoint(tx, () =>
              tx.pair.create({
                data: {
                  tournamentId,
                  capacitySlot: slot,
                  registeredByUserId: importedByUserId,
                  fantasyName: unit.fantasyName,
                  importBatchId: batch.id,
                },
              }),
            );
            break;
          } catch (error) {
            if (!isUniqueViolation(error)) throw error;
          }
        }
        if (!pair) {
          throw new TournamentFullError("Il torneo ha raggiunto il numero massimo di coppie.");
        }

        for (let i = 0; i < players.length; i++) {
          await tx.registration.create({
            data: {
              tournamentId,
              pairId: pair.id,
              seatInPair: i + 1,
              playerId: players[i].id,
              registeredByUserId: importedByUserId,
              declaredLevel: DEFAULT_LEVEL,
              allowReassignment: unit.allowReassignment,
            },
          });
        }

        if (unit.tableNumber != null) {
          const used = tableSlotUsed.get(unit.tableNumber) ?? 0;
          if (used < 2) {
            const table = await tx.tournamentTable.findUnique({
              where: { tournamentId_number: { tournamentId, number: unit.tableNumber } },
            });
            if (table) {
              try {
                await withSavepoint(tx, () =>
                  tx.pair.update({
                    where: { id: pair.id },
                    data: { tableId: table.id, tableSlot: used + 1 },
                  }),
                );
                tableSlotUsed.set(unit.tableNumber, used + 1);
              } catch (error) {
                if (!isUniqueViolation(error)) throw error;
              }
            }
          }
        }
        createdPairs++;
      });
    }
  } catch (error) {
    // Import fallito a metà: annulla quanto già creato da questo batch,
    // per non lasciare dati di test parziali nel database reale.
    await prisma.pair.deleteMany({ where: { importBatchId: batch.id } });
    await prisma.player.deleteMany({ where: { importBatchId: batch.id } });
    await prisma.importBatch.delete({ where: { id: batch.id } });
    throw error;
  }

  return { batchId: batch.id, createdPairs };
}

export async function deleteImportBatch(batchId: string) {
  await prisma.pair.deleteMany({ where: { importBatchId: batchId } });
  await prisma.player.deleteMany({ where: { importBatchId: batchId } });
  await prisma.importBatch.delete({ where: { id: batchId } });
}
