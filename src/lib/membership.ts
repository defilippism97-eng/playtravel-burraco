import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { MembershipPeriodSource } from "@/generated/prisma/enums";
import { membershipCycleFor, nextCycle, isInLastTwoMonthsOfCycle } from "@/lib/membership-cycle";

export { MEMBERSHIP_FEE_CENTS } from "@/lib/membership-cycle";

// Verifica se esiste già un periodo (passato, presente o futuro) che
// copre la data indicata — non basta controllare se l'utente è
// "attualmente" socio, va considerata l'intera storia dei periodi.
export async function findCoveringMembership(userId: string, referenceDate: Date) {
  return prisma.membershipPeriod.findFirst({
    where: {
      userId,
      startDate: { lte: referenceDate },
      endDate: { gte: referenceDate },
    },
  });
}

// Crea il periodo di tesseramento che copre referenceDate (se non esiste
// già) e applica la regola della "tessera corta": se purchaseDate cade
// negli ultimi due mesi (luglio/agosto) del ciclo appena acquistato, viene
// emesso automaticamente e gratuitamente anche il ciclo successivo.
export async function ensureMembershipForDate(
  tx: Prisma.TransactionClient,
  userId: string,
  referenceDate: Date,
  purchaseDate: Date,
  source: MembershipPeriodSource,
): Promise<{ alreadyCovered: boolean; bonusCycleCreated: boolean }> {
  const existing = await tx.membershipPeriod.findFirst({
    where: {
      userId,
      startDate: { lte: referenceDate },
      endDate: { gte: referenceDate },
    },
  });
  if (existing) {
    return { alreadyCovered: true, bonusCycleCreated: false };
  }

  const cycle = membershipCycleFor(referenceDate);
  await tx.membershipPeriod.create({
    data: { userId, startDate: cycle.start, endDate: cycle.end, source },
  });

  if (!isInLastTwoMonthsOfCycle(purchaseDate, cycle)) {
    return { alreadyCovered: false, bonusCycleCreated: false };
  }

  const bonus = nextCycle(cycle);
  const bonusExisting = await tx.membershipPeriod.findFirst({
    where: { userId, startDate: bonus.start, endDate: bonus.end },
  });
  if (bonusExisting) {
    return { alreadyCovered: false, bonusCycleCreated: false };
  }
  await tx.membershipPeriod.create({
    data: { userId, startDate: bonus.start, endDate: bonus.end, source: "BONUS" },
  });
  return { alreadyCovered: false, bonusCycleCreated: true };
}
