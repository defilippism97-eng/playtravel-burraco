-- CreateEnum
CREATE TYPE "TournamentAvailability" AS ENUM ('APERTO', 'QUASI_PIENO', 'SOLD_OUT', 'CHIUSO');

-- AlterTable
ALTER TABLE "Tournament" ADD COLUMN     "availability" "TournamentAvailability" NOT NULL DEFAULT 'APERTO';
