import { auth } from "@/auth";

// Seconda verifica lato server action, oltre al gating ottimistico in
// src/proxy.ts (che copre le pagine ma non necessariamente ogni invocazione
// diretta di una server action).
export async function requireApprovedUser() {
  const session = await auth();
  if (!session?.user || session.user.approvalStatus !== "APPROVED") {
    throw new Error("Non autorizzato.");
  }
  return session.user;
}
