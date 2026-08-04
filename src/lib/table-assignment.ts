import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export class TableSlotTakenError extends Error {}

// Assegnazione manuale dell'admin: il vincolo @@unique([tableId, tableSlot])
// su Pair è ciò che impedisce davvero due coppie sulla stessa posizione,
// non un controllo applicativo.
export async function assignPairToTable(
  pairId: string,
  tableId: string,
  tableSlot: number,
) {
  try {
    await prisma.pair.update({
      where: { id: pairId },
      data: { tableId, tableSlot },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new TableSlotTakenError(
        "Questo tavolo è già occupato da un'altra coppia.",
      );
    }
    throw error;
  }
}

export async function unassignPairFromTable(pairId: string) {
  await prisma.pair.update({
    where: { id: pairId },
    data: { tableId: null, tableSlot: null },
  });
}
