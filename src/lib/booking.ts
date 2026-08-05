import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { Level } from "@/generated/prisma/enums";
import { withSavepoint } from "@/lib/db-savepoint";

export class TournamentFullError extends Error {}
export class AlreadyRegisteredError extends Error {}
export class PairNotOpenError extends Error {}
export class NotOwnerError extends Error {}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

type PlayerInput = {
  playerId: string;
  declaredLevel: Level;
  allowReassignment: boolean;
  buffetOptIn: boolean;
};

// Race-safety: la vera guardia di capienza è @@unique([tournamentId,
// capacitySlot]) su Pair, non un conteggio letto prima di scrivere. Proviamo
// gli slot 1..maxSlots in ordine finché uno non si libera; sotto carico
// concorrente, più richieste convergono sullo stesso slot ma solo una vince
// — le altre passano allo slot successivo. Stesso principio della
// prenotazione tavoli, applicato a uno slot di capienza astratto invece che
// a una posizione fisica (che ora assegna solo l'admin).
async function claimCapacitySlot(
  tx: Prisma.TransactionClient,
  params: { tournamentId: string; maxSlots: number; registeredByUserId: string; fantasyName?: string },
) {
  const { tournamentId, maxSlots, registeredByUserId, fantasyName } = params;
  for (let slot = 1; slot <= maxSlots; slot++) {
    try {
      return await withSavepoint(tx, () =>
        tx.pair.create({
          data: {
            tournamentId,
            capacitySlot: slot,
            registeredByUserId,
            fantasyName,
          },
        }),
      );
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new TournamentFullError("Il torneo ha raggiunto il numero massimo di coppie.");
}

async function assertNotRegistered(
  tx: Prisma.TransactionClient,
  tournamentId: string,
  playerId: string,
) {
  const already = await tx.registration.findUnique({
    where: { tournamentId_playerId: { tournamentId, playerId } },
  });
  if (already) {
    throw new AlreadyRegisteredError("Questa persona è già iscritta a questo torneo.");
  }
}

async function maxSlotsFor(tournamentId: string) {
  const tournament = await prisma.tournament.findUniqueOrThrow({
    where: { id: tournamentId },
    select: { tableCount: true },
  });
  return tournament.tableCount * 2; // 2 coppie per tavolo, sempre 4 posti
}

// Iscrive una coppia completa (entrambi i giocatori noti).
export async function registerPair(params: {
  tournamentId: string;
  registeredByUserId: string;
  fantasyName?: string;
  first: PlayerInput;
  second: PlayerInput;
}) {
  const { tournamentId, registeredByUserId, fantasyName, first, second } = params;
  const maxSlots = await maxSlotsFor(tournamentId);

  return prisma.$transaction(async (tx) => {
    await assertNotRegistered(tx, tournamentId, first.playerId);
    await assertNotRegistered(tx, tournamentId, second.playerId);

    const pair = await claimCapacitySlot(tx, {
      tournamentId,
      maxSlots,
      registeredByUserId,
      fantasyName,
    });

    try {
      await tx.registration.create({
        data: {
          tournamentId,
          pairId: pair.id,
          seatInPair: 1,
          playerId: first.playerId,
          registeredByUserId,
          declaredLevel: first.declaredLevel,
          allowReassignment: first.allowReassignment,
          buffetOptIn: first.buffetOptIn,
        },
      });
      await tx.registration.create({
        data: {
          tournamentId,
          pairId: pair.id,
          seatInPair: 2,
          playerId: second.playerId,
          registeredByUserId,
          declaredLevel: second.declaredLevel,
          allowReassignment: second.allowReassignment,
          buffetOptIn: second.buffetOptIn,
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AlreadyRegisteredError("Questa persona è già iscritta a questo torneo.");
      }
      throw error;
    }
    return pair;
  });
}

// Iscrive un singolo in cerca di compagno: la coppia resta "aperta" (un
// solo posto occupato) finché qualcuno non la completa dalla bacheca dei
// singoli o l'admin non assegna un abbinamento.
export async function registerSingle(params: {
  tournamentId: string;
  registeredByUserId: string;
  fantasyName?: string;
  player: PlayerInput;
}) {
  const { tournamentId, registeredByUserId, fantasyName, player } = params;
  const maxSlots = await maxSlotsFor(tournamentId);

  return prisma.$transaction(async (tx) => {
    await assertNotRegistered(tx, tournamentId, player.playerId);

    const pair = await claimCapacitySlot(tx, {
      tournamentId,
      maxSlots,
      registeredByUserId,
      fantasyName,
    });

    try {
      await tx.registration.create({
        data: {
          tournamentId,
          pairId: pair.id,
          seatInPair: 1,
          playerId: player.playerId,
          registeredByUserId,
          declaredLevel: player.declaredLevel,
          allowReassignment: player.allowReassignment,
          buffetOptIn: player.buffetOptIn,
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AlreadyRegisteredError("Questa persona è già iscritta a questo torneo.");
      }
      throw error;
    }
    return pair;
  });
}

// Cancella UN SOLO posto (una Registration), non l'intera coppia: dopo un
// abbinamento dalla bacheca dei singoli, una coppia può contenere due
// persone registrate da due utenti diversi — ognuno deve poter toccare
// solo il proprio posto (o quello di chi ha aggiunto lui stesso), mai
// quello di un iscritto indipendente. Se resta l'altro posto occupato, la
// coppia torna "aperta" (in cerca di compagno); se era l'ultimo posto, la
// coppia viene eliminata e il suo capacitySlot si libera.
export async function cancelRegistration(registrationId: string, requesterId: string) {
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: { player: true, tournament: { select: { title: true } } },
  });
  if (!registration || registration.registeredByUserId !== requesterId) {
    throw new NotOwnerError("Iscrizione non trovata.");
  }
  await prisma.$transaction(async (tx) => {
    await tx.registration.delete({ where: { id: registrationId } });
    const remaining = await tx.registration.count({ where: { pairId: registration.pairId } });
    if (remaining === 0) {
      await tx.pair.delete({ where: { id: registration.pairId } });
    }
  });
  return registration;
}

// Modifica i dati di UN SOLO posto (livello dichiarato, disponibilità a
// cambiare tavolo, adesione al buffet) — stessa regola di appartenenza di
// cancelRegistration.
export async function updateRegistration(
  registrationId: string,
  requesterId: string,
  data: { declaredLevel: Level; allowReassignment: boolean; buffetOptIn: boolean },
) {
  const registration = await prisma.registration.findUnique({ where: { id: registrationId } });
  if (!registration || registration.registeredByUserId !== requesterId) {
    throw new NotOwnerError("Iscrizione non trovata.");
  }
  return prisma.registration.update({ where: { id: registrationId }, data });
}

async function assertOpenPair(tx: Prisma.TransactionClient, pairId: string) {
  const registrations = await tx.registration.findMany({ where: { pairId } });
  if (registrations.length !== 1) {
    throw new PairNotOpenError("Questa coppia non è più disponibile per un abbinamento.");
  }
  return registrations[0];
}

// Bacheca dei singoli: propone un abbinamento tra due coppie aperte.
export async function proposePairing(params: {
  fromPairId: string;
  toPairId: string;
  requesterId: string;
}) {
  const { fromPairId, toPairId, requesterId } = params;
  if (fromPairId === toPairId) {
    throw new PairNotOpenError("Non puoi proporre un abbinamento a te stesso.");
  }
  const fromPair = await prisma.pair.findUnique({ where: { id: fromPairId } });
  if (!fromPair || fromPair.registeredByUserId !== requesterId) {
    throw new NotOwnerError("Coppia non trovata.");
  }
  return prisma.$transaction(async (tx) => {
    await assertOpenPair(tx, fromPairId);
    await assertOpenPair(tx, toPairId);
    try {
      return await tx.pairingProposal.create({ data: { fromPairId, toPairId } });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new PairNotOpenError("Hai già proposto un abbinamento a questa persona.");
      }
      throw error;
    }
  });
}

// Unisce due coppie aperte in una sola: riempie il posto libero di toPair
// con il giocatore di fromPair, poi elimina fromPair (libera il suo
// capacitySlot). Usata sia dall'accettazione di una proposta sia
// dall'abbinamento manuale dell'admin.
async function mergeOpenPairs(
  tx: Prisma.TransactionClient,
  fromPairId: string,
  toPairId: string,
) {
  const fromReg = await assertOpenPair(tx, fromPairId);
  await assertOpenPair(tx, toPairId);

  const nextSeat = fromReg.seatInPair === 1 ? 2 : 1;
  // Nota: qui assumiamo che toPair abbia il seatInPair opposto libero (vero
  // per costruzione: ogni coppia aperta ha esattamente un posto occupato,
  // seatInPair 1 o 2). Se per qualche motivo combaciano sullo stesso seat,
  // il vincolo unique blocca comunque l'inserimento accidentale.
  try {
    await tx.registration.create({
      data: {
        tournamentId: fromReg.tournamentId,
        pairId: toPairId,
        seatInPair: nextSeat,
        playerId: fromReg.playerId,
        registeredByUserId: fromReg.registeredByUserId,
        declaredLevel: fromReg.declaredLevel,
        allowReassignment: fromReg.allowReassignment,
        buffetOptIn: fromReg.buffetOptIn,
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new PairNotOpenError("Questa coppia non è più disponibile per un abbinamento.");
    }
    throw error;
  }

  await tx.pairingProposal.updateMany({
    where: {
      status: "PENDING",
      OR: [{ fromPairId }, { toPairId: fromPairId }, { fromPairId: toPairId }, { toPairId }],
    },
    data: { status: "CANCELLED" },
  });
  await tx.pair.delete({ where: { id: fromPairId } });
}

export async function acceptProposal(proposalId: string, requesterId: string) {
  const proposal = await prisma.pairingProposal.findUnique({
    where: { id: proposalId },
    include: { toPair: true },
  });
  if (!proposal || proposal.toPair.registeredByUserId !== requesterId) {
    throw new NotOwnerError("Proposta non trovata.");
  }
  if (proposal.status !== "PENDING") {
    throw new PairNotOpenError("Questa proposta non è più valida.");
  }
  await prisma.$transaction(async (tx) => {
    await mergeOpenPairs(tx, proposal.fromPairId, proposal.toPairId);
    await tx.pairingProposal.update({
      where: { id: proposalId },
      data: { status: "ACCEPTED" },
    });
  });
}

export async function declineProposal(proposalId: string, requesterId: string) {
  const proposal = await prisma.pairingProposal.findUnique({
    where: { id: proposalId },
    include: { toPair: true },
  });
  if (!proposal || proposal.toPair.registeredByUserId !== requesterId) {
    throw new NotOwnerError("Proposta non trovata.");
  }
  await prisma.pairingProposal.update({
    where: { id: proposalId },
    data: { status: "DECLINED" },
  });
}

// Abbinamento manuale dell'admin per chi non trova nessuno dalla bacheca.
export async function adminMergePairs(fromPairId: string, toPairId: string) {
  await prisma.$transaction((tx) => mergeOpenPairs(tx, fromPairId, toPairId));
}
