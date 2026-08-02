import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { Level } from "@/generated/prisma/enums";

export class SeatTakenError extends Error {}
export class AlreadyRegisteredError extends Error {}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

// Occupa un posto (seatInPair 1 o 2) nella coppia del tavolo/slot indicati.
// Race-safety: non facciamo affidamento sull'isolamento della transazione,
// ma sui vincoli unique del database (@@unique([tableId, slot]) su Pair e
// @@unique([pairId, seatInPair]) su Registration), che sono l'unica cosa
// che impedisce davvero a due utenti di accaparrarsi lo stesso posto in
// contemporanea. Le letture qui sotto servono solo a scegliere un posto
// libero "a occhio"; se qualcun altro lo occupa nel frattempo, l'insert
// fallisce per violazione del vincolo e rilanciamo SeatTakenError.
export async function claimSeat(params: {
  tournamentId: string;
  tableId: string;
  slot: number;
  playerId: string;
  registeredByUserId: string;
  declaredLevel: Level;
  allowReassignment: boolean;
}) {
  const {
    tournamentId,
    tableId,
    slot,
    playerId,
    registeredByUserId,
    declaredLevel,
    allowReassignment,
  } = params;

  return prisma.$transaction(async (tx) => {
    const already = await tx.registration.findUnique({
      where: { tournamentId_playerId: { tournamentId, playerId } },
    });
    if (already) {
      throw new AlreadyRegisteredError(
        "Questa persona è già iscritta a questo torneo.",
      );
    }

    let pair = await tx.pair.findUnique({
      where: { tableId_slot: { tableId, slot } },
    });

    if (!pair) {
      try {
        pair = await tx.pair.create({
          data: { tournamentId, tableId, slot },
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        pair = await tx.pair.findUnique({
          where: { tableId_slot: { tableId, slot } },
        });
        if (!pair) throw error;
      }
    }

    const registrations = await tx.registration.findMany({
      where: { pairId: pair.id },
      select: { seatInPair: true },
    });
    if (registrations.length >= 2) {
      throw new SeatTakenError("Questa coppia è già al completo.");
    }
    const seatInPair = registrations.some((r) => r.seatInPair === 1) ? 2 : 1;

    try {
      return await tx.registration.create({
        data: {
          tournamentId,
          pairId: pair.id,
          seatInPair,
          playerId,
          registeredByUserId,
          declaredLevel,
          allowReassignment,
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        const target = (error as Prisma.PrismaClientKnownRequestError).meta
          ?.target;
        const targetStr = Array.isArray(target)
          ? target.join(",")
          : String(target ?? "");
        if (targetStr.includes("playerId")) {
          throw new AlreadyRegisteredError(
            "Questa persona è già iscritta a questo torneo.",
          );
        }
        throw new SeatTakenError(
          "Posto appena occupato da un altro utente, riprova.",
        );
      }
      throw error;
    }
  });
}

// Cancellazione: cancellazione fisica della riga (nessuno stato "annullato"
// da tenere in giro, per non complicare i vincoli unique su
// tournamentId+playerId). Se la coppia resta senza iscritti, liberiamo
// anche il posto al tavolo eliminando la Pair.
export async function releaseSeat(registrationId: string, requesterId: string) {
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
  });
  if (!registration || registration.registeredByUserId !== requesterId) {
    throw new Error("Iscrizione non trovata.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.registration.delete({ where: { id: registrationId } });
    const remaining = await tx.registration.count({
      where: { pairId: registration.pairId },
    });
    if (remaining === 0) {
      await tx.pair.delete({ where: { id: registration.pairId } });
    }
  });
}
