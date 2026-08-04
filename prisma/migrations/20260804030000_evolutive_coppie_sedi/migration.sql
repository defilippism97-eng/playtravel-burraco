-- CreateEnum
CREATE TYPE "TournamentTeamFormat" AS ENUM ('COPPIE', 'SINGOLI', 'SQUADRE');

-- CreateEnum
CREATE TYPE "BuffetMode" AS ENUM ('NESSUNO', 'OBBLIGATORIO', 'OPZIONALE');

-- CreateEnum
CREATE TYPE "PairingProposalStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED');

-- AlterEnum: preserva i valori esistenti su Player.level e
-- Registration.declaredLevel (cast esplicito, non drop+recreate).
BEGIN;
CREATE TYPE "Level_new" AS ENUM ('BASE', 'MEDIO', 'AVANZATO');
ALTER TABLE "Player" ALTER COLUMN "level" TYPE "Level_new" USING (
  CASE "level"::text
    WHEN 'AMATORE' THEN 'BASE'
    WHEN 'INTERMEDIO' THEN 'MEDIO'
    WHEN 'PROFESSIONISTA' THEN 'AVANZATO'
  END
)::"Level_new";
ALTER TABLE "Registration" ALTER COLUMN "declaredLevel" TYPE "Level_new" USING (
  CASE "declaredLevel"::text
    WHEN 'AMATORE' THEN 'BASE'
    WHEN 'INTERMEDIO' THEN 'MEDIO'
    WHEN 'PROFESSIONISTA' THEN 'AVANZATO'
  END
)::"Level_new";
ALTER TYPE "Level" RENAME TO "Level_old";
ALTER TYPE "Level_new" RENAME TO "Level";
DROP TYPE "public"."Level_old";
COMMIT;

-- CreateTable
CREATE TABLE "Venue" (
    "id" TEXT NOT NULL,
    "area" "TournamentVenue" NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- AlterTable: aggiunge venueId nullable per poter migrare i dati esistenti
-- prima di renderlo obbligatorio (vedi backfill più sotto).
ALTER TABLE "Tournament"
  ADD COLUMN "buffetMode" "BuffetMode" NOT NULL DEFAULT 'NESSUNO',
  ADD COLUMN "teamFormat" "TournamentTeamFormat" NOT NULL DEFAULT 'COPPIE',
  ADD COLUMN "venueId" TEXT;

-- Backfill: crea una Venue reale per ogni torneo esistente a partire dai
-- suoi campi venue/locationName/address (dati già inseriti dall'admin, non
-- inventati), poi collega il torneo alla nuova sede.
INSERT INTO "Venue" ("id", "area", "name", "address")
SELECT gen_random_uuid()::text, "venue", "locationName", "address"
FROM "Tournament";

UPDATE "Tournament" t
SET "venueId" = v."id"
FROM "Venue" v
WHERE v."name" = t."locationName" AND v."address" = t."address" AND v."area" = t."venue";

ALTER TABLE "Tournament" ALTER COLUMN "venueId" SET NOT NULL;

ALTER TABLE "Tournament"
  DROP COLUMN "address",
  DROP COLUMN "lat",
  DROP COLUMN "lng",
  DROP COLUMN "locationName",
  DROP COLUMN "seatsPerTable",
  DROP COLUMN "venue";

-- AlterTable
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

-- AlterTable
ALTER TABLE "Registration" ADD COLUMN "buffetOptIn" BOOLEAN NOT NULL DEFAULT false;

-- DropIndex
DROP INDEX "Pair_tableId_slot_key";

-- DropIndex
DROP INDEX "Pair_tournamentId_idx";

-- AlterTable: Pair non ha righe in produzione, nessun backfill necessario
-- per capacitySlot.
ALTER TABLE "Pair"
  DROP COLUMN "slot",
  ADD COLUMN "capacitySlot" INTEGER NOT NULL,
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "fantasyName" TEXT,
  ADD COLUMN "registeredByUserId" TEXT,
  ADD COLUMN "tableSlot" INTEGER;

-- CreateTable
CREATE TABLE "PairingProposal" (
    "id" TEXT NOT NULL,
    "fromPairId" TEXT NOT NULL,
    "toPairId" TEXT NOT NULL,
    "status" "PairingProposalStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PairingProposal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PairingProposal_fromPairId_toPairId_key" ON "PairingProposal"("fromPairId", "toPairId");

-- CreateIndex
CREATE UNIQUE INDEX "Pair_tournamentId_capacitySlot_key" ON "Pair"("tournamentId", "capacitySlot");

-- CreateIndex
CREATE UNIQUE INDEX "Pair_tableId_tableSlot_key" ON "Pair"("tableId", "tableSlot");

-- AddForeignKey
ALTER TABLE "Tournament" ADD CONSTRAINT "Tournament_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pair" ADD CONSTRAINT "Pair_registeredByUserId_fkey" FOREIGN KEY ("registeredByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PairingProposal" ADD CONSTRAINT "PairingProposal_fromPairId_fkey" FOREIGN KEY ("fromPairId") REFERENCES "Pair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PairingProposal" ADD CONSTRAINT "PairingProposal_toPairId_fkey" FOREIGN KEY ("toPairId") REFERENCES "Pair"("id") ON DELETE CASCADE ON UPDATE CASCADE;
