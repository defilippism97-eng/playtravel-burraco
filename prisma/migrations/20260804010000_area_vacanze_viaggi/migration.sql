-- Rinomina il tipo condiviso invece di drop+recreate: preserva i valori esistenti.
ALTER TYPE "TournamentStatus" RENAME TO "ListingStatus";

-- CreateEnum
CREATE TYPE "TripType" AS ENUM ('WEEKEND', 'SETTIMANA', 'FESTIVITA');

-- CreateEnum
CREATE TYPE "RoomType" AS ENUM ('SINGOLA', 'DOPPIA', 'MATRIMONIALE', 'FAMILY');

-- CreateEnum
CREATE TYPE "TripBookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'WAITLIST', 'CANCELLED');

-- AlterTable
ALTER TABLE "GalleryItem" ADD COLUMN     "tripId" TEXT;

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "type" "TripType" NOT NULL,
    "dateStart" TIMESTAMP(3) NOT NULL,
    "dateEnd" TIMESTAMP(3) NOT NULL,
    "location" TEXT NOT NULL,
    "posterMediaId" TEXT,
    "description" TEXT,
    "includes" TEXT[],
    "maxParticipants" INTEGER,
    "registrationOpen" BOOLEAN NOT NULL DEFAULT true,
    "status" "ListingStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripBooking" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "bookedByUserId" TEXT NOT NULL,
    "roomType" "RoomType" NOT NULL,
    "guestNames" TEXT[],
    "specialRequests" TEXT,
    "status" "TripBookingStatus" NOT NULL DEFAULT 'PENDING',
    "privacyAcceptedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trip_posterMediaId_key" ON "Trip"("posterMediaId");

-- CreateIndex
CREATE INDEX "TripBooking_tripId_idx" ON "TripBooking"("tripId");

-- CreateIndex
CREATE INDEX "GalleryItem_tripId_idx" ON "GalleryItem"("tripId");

-- AddForeignKey
ALTER TABLE "GalleryItem" ADD CONSTRAINT "GalleryItem_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_posterMediaId_fkey" FOREIGN KEY ("posterMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripBooking" ADD CONSTRAINT "TripBooking_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripBooking" ADD CONSTRAINT "TripBooking_bookedByUserId_fkey" FOREIGN KEY ("bookedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
