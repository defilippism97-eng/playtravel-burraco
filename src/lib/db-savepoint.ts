import { Prisma } from "@/generated/prisma/client";

let counter = 0;

// Postgres aborta l'intera transazione alla prima query fallita (es. un
// vincolo unique violato): senza SAVEPOINT, catturare l'errore e continuare
// con altre query nella STESSA transazione fallisce a catena con "current
// transaction is aborted" (25P02), anche se l'errore viene gestito in JS.
// Necessario per qualunque retry-on-conflict dentro una $transaction
// interattiva (es. claimCapacitySlot in booking.ts).
export async function withSavepoint<T>(
  tx: Prisma.TransactionClient,
  fn: () => Promise<T>,
): Promise<T> {
  const name = `sp_${counter++}`;
  await tx.$executeRawUnsafe(`SAVEPOINT ${name}`);
  try {
    const result = await fn();
    await tx.$executeRawUnsafe(`RELEASE SAVEPOINT ${name}`);
    return result;
  } catch (error) {
    await tx.$executeRawUnsafe(`ROLLBACK TO SAVEPOINT ${name}`);
    throw error;
  }
}
