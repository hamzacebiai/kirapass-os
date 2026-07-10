-- Additive: dedicated media domain owned by Listing (1:many). No data migration.

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT');
CREATE TYPE "MediaRole" AS ENUM ('COVER', 'GALLERY');
CREATE TYPE "MediaOptimizationStatus" AS ENUM ('PENDING', 'OPTIMIZED', 'FAILED');

-- CreateTable
CREATE TABLE "listing_media" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "type" "MediaType" NOT NULL DEFAULT 'IMAGE',
  "role" "MediaRole" NOT NULL DEFAULT 'GALLERY',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "altText" TEXT,
  "optimizationStatus" "MediaOptimizationStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "listing_media_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "listing_media_listingId_idx" ON "listing_media"("listingId");
CREATE INDEX "listing_media_listingId_role_idx" ON "listing_media"("listingId", "role");

-- AddForeignKey
ALTER TABLE "listing_media"
  ADD CONSTRAINT "listing_media_listingId_fkey"
  FOREIGN KEY ("listingId") REFERENCES "listings"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
