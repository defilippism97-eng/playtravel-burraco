import "server-only";
import { auth } from "@/auth";

// Il gating principale avviene in src/proxy.ts (controllo ottimistico sul
// JWT); questa funzione è una seconda verifica lato server-action/pagina,
// perché le server action possono essere invocate anche fuori dal
// matcher del proxy.
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Non autorizzato.");
  }
  return session.user;
}
