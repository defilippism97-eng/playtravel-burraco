-- CreateEnum
CREATE TYPE "TournamentVenue" AS ENUM ('FRASCATI', 'COLONNA', 'VILLAGGIO_PRENESTINO', 'CASTELVERDE');

-- CreateEnum
CREATE TYPE "TimeSlot" AS ENUM ('POMERIDIANO', 'SERALE');

-- CreateEnum
CREATE TYPE "PageSlug" AS ENUM ('HOME', 'CHI_SIAMO', 'CONTATTI', 'UNISCITI_A_NOI');

-- AlterTable: preserva i dati esistenti (rename, non drop+add)
ALTER TABLE "Tournament" RENAME COLUMN "location" TO "locationName";
ALTER TABLE "Tournament" DROP COLUMN "posterImageUrl";

ALTER TABLE "Tournament"
  ADD COLUMN "feeBuffetCents" INTEGER,
  ADD COLUMN "feeTournamentCents" INTEGER,
  ADD COLUMN "posterMediaId" TEXT,
  ADD COLUMN "schedule" TEXT,
  ADD COLUMN "timeSlot" "TimeSlot" NOT NULL DEFAULT 'SERALE',
  ADD COLUMN "venue" "TournamentVenue" NOT NULL DEFAULT 'FRASCATI';

-- rimuove i default temporanei: da qui in poi ogni nuovo torneo li imposta esplicitamente
ALTER TABLE "Tournament" ALTER COLUMN "timeSlot" DROP DEFAULT;
ALTER TABLE "Tournament" ALTER COLUMN "venue" DROP DEFAULT;

-- CreateTable
CREATE TABLE "Media" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "focalX" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "focalY" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "alt" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageContent" (
    "id" TEXT NOT NULL,
    "slug" "PageSlug" NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GalleryItem" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "mediaId" TEXT NOT NULL,
    "pageContentId" TEXT,

    CONSTRAINT "GalleryItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PageContent_slug_key" ON "PageContent"("slug");

-- CreateIndex
CREATE INDEX "GalleryItem_pageContentId_idx" ON "GalleryItem"("pageContentId");

-- CreateIndex
CREATE UNIQUE INDEX "Tournament_posterMediaId_key" ON "Tournament"("posterMediaId");

-- AddForeignKey
ALTER TABLE "GalleryItem" ADD CONSTRAINT "GalleryItem_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GalleryItem" ADD CONSTRAINT "GalleryItem_pageContentId_fkey" FOREIGN KEY ("pageContentId") REFERENCES "PageContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tournament" ADD CONSTRAINT "Tournament_posterMediaId_fkey" FOREIGN KEY ("posterMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
