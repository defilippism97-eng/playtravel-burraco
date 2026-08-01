import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL!;

// In produzione (Neon) usiamo il driver serverless di Neon (WebSocket,
// compatibile con le funzioni serverless di Vercel). In locale (es.
// `prisma dev`) puntiamo a un Postgres qualunque via node-postgres, dato
// che il driver Neon richiede l'infrastruttura proxy di Neon.
const adapter = connectionString.includes("neon.tech")
  ? new PrismaNeon({ connectionString })
  : new PrismaPg({ connectionString });

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
